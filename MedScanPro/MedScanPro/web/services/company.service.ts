import { getAdminFirestore, getAdminAuth } from '@/lib/firebase/admin';
import type { CompanyDoc, CompanyMemberDoc } from '@/lib/types/models';
import type {
  CompanyRegistrationInput,
  CompanySelfRegistrationInput,
  CompanyStatusUpdateInput,
} from '@/lib/validation/company';
import {
  CompanyRegistrationSchema,
  CompanySelfRegistrationSchema,
  CompanyStatusUpdateSchema,
} from '@/lib/validation/company';
import { logAuditEvent } from './audit.service';

export interface SelfRegisterCompanyResult {
  companyId: string;
  companyName: string;
  registrationNumber: string;
  contactEmail: string;
  status: 'pending';
  ownerUid: string;
}

/**
 * Self-service registration for a new pharmaceutical company.
 * 
 * Atomically:
 * 1. Validates inputs & uniqueness of registrationNumber and contactEmail.
 * 2. Creates the Firebase Auth user record.
 * 3. Assigns custom claims (platformRole: 'company_user', companyId, companyRole: 'company_owner').
 * 4. Batches Firestore writes: /companies/{id} (status: 'pending'), /members/{uid}, /users/{uid}.
 * 5. Rolls back Auth user creation if database write fails.
 * 6. Logs immutable audit event.
 */
export async function selfRegisterCompany(
  rawInput: unknown
): Promise<SelfRegisterCompanyResult> {
  const validated = CompanySelfRegistrationSchema.parse(rawInput);
  const db = getAdminFirestore();
  const auth = getAdminAuth();

  const normalizedEmail = validated.contactEmail.trim().toLowerCase();
  const normalizedRegNumber = validated.registrationNumber.trim().toUpperCase();

  // 1. Check for duplicate registration identifier in Firestore
  const duplicateRegCheck = await db
    .collection('companies')
    .where('registrationNumber', '==', normalizedRegNumber)
    .limit(1)
    .get();

  if (!duplicateRegCheck.empty) {
    throw new Error(
      `A pharmaceutical company with registration number "${normalizedRegNumber}" already exists or is under review.`
    );
  }

  // 2. Check if contact email is already registered in Firebase Auth
  try {
    const existingUser = await auth.getUserByEmail(normalizedEmail);
    if (existingUser) {
      throw new Error(
        `An account with email "${normalizedEmail}" is already registered. Please sign in or use a different official corporate email.`
      );
    }
  } catch (err: any) {
    if (err.code !== 'auth/user-not-found' && !err.message?.includes('already registered')) {
      throw err;
    }
  }

  // 3. Create Firebase Auth user
  let userRecord;
  try {
    userRecord = await auth.createUser({
      email: normalizedEmail,
      password: validated.password,
      displayName: validated.companyName,
    });
  } catch (authErr: any) {
    if (authErr.code === 'auth/email-already-exists') {
      throw new Error(
        `An account with email "${normalizedEmail}" is already registered. Please sign in.`
      );
    }
    throw new Error(authErr.message || 'Failed to create company authentication account.');
  }

  const ownerUid = userRecord.uid;
  const companyRef = db.collection('companies').doc();
  const companyId = companyRef.id;
  const now = new Date().toISOString();

  // 4. Set custom claims on the new user for immediate role resolution
  try {
    await auth.setCustomUserClaims(ownerUid, {
      platformRole: 'company_user',
      companyId: companyId,
      companyRole: 'company_owner',
    });
  } catch (claimErr) {
    await auth.deleteUser(ownerUid).catch(() => {});
    throw claimErr;
  }

  // 5. Atomic Firestore batch write: /companies, /members, and /users
  const companyData: CompanyDoc = {
    id: companyId,
    companyName: validated.companyName,
    registrationNumber: normalizedRegNumber,
    address: validated.address?.trim() || 'Registered Corporate Office',
    contactEmail: normalizedEmail,
    status: 'pending', // FORCED server-side: NEVER allow self-approval!
    ownerId: ownerUid,
    createdAt: now,
    updatedAt: now,
  };

  const memberData: CompanyMemberDoc = {
    uid: ownerUid,
    companyId: companyId,
    companyRole: 'company_owner',
    invitedBy: ownerUid,
    joinedAt: now,
  };

  const userProfileData = {
    uid: ownerUid,
    email: normalizedEmail,
    displayName: validated.companyName,
    platformRole: 'company_user',
    companyId: companyId,
    companyRole: 'company_owner',
    createdAt: now,
    updatedAt: now,
  };

  const batch = db.batch();
  batch.set(companyRef, companyData);
  batch.set(companyRef.collection('members').doc(ownerUid), memberData);
  batch.set(db.collection('users').doc(ownerUid), userProfileData);

  try {
    await batch.commit();
  } catch (batchErr) {
    // Rollback: delete Auth user so no orphaned or unauthorized user remains
    await auth.deleteUser(ownerUid).catch(() => {});
    throw batchErr;
  }

  // 6. Record audit log for regulatory tracking
  await logAuditEvent({
    action: 'COMPANY_SELF_REGISTERED',
    actorUid: ownerUid,
    actorRole: 'company_user',
    targetCollection: 'companies',
    targetId: companyId,
    after: companyData,
    metadata: {
      registrationNumber: normalizedRegNumber,
      contactEmail: normalizedEmail,
    },
  });

  return {
    companyId,
    companyName: validated.companyName,
    registrationNumber: normalizedRegNumber,
    contactEmail: normalizedEmail,
    status: 'pending',
    ownerUid,
  };
}

export async function registerCompany(params: {
  input: CompanyRegistrationInput;
  ownerUid: string;
}): Promise<CompanyDoc> {
  const validated = CompanyRegistrationSchema.parse(params.input);
  const db = getAdminFirestore();

  // Check for duplicate registration identifier
  const duplicateCheck = await db
    .collection('companies')
    .where('registrationNumber', '==', validated.registrationNumber)
    .limit(1)
    .get();

  if (!duplicateCheck.empty) {
    throw new Error(`A company with registration number "${validated.registrationNumber}" already exists.`);
  }

  const companyRef = db.collection('companies').doc();
  const now = new Date().toISOString();

  const companyData: CompanyDoc = {
    id: companyRef.id,
    companyName: validated.companyName,
    registrationNumber: validated.registrationNumber,
    address: validated.address,
    contactEmail: validated.contactEmail,
    ...(validated.contactPhone ? { contactPhone: validated.contactPhone } : {}),
    ...(validated.website ? { website: validated.website } : {}),
    status: 'pending',
    ownerId: params.ownerUid,
    createdAt: now,
    updatedAt: now,
  };

  const batch = db.batch();
  batch.set(companyRef, companyData);

  // Assign initial company owner in members subcollection
  const memberRef = companyRef.collection('members').doc(params.ownerUid);
  const memberData: CompanyMemberDoc = {
    uid: params.ownerUid,
    companyId: companyRef.id,
    companyRole: 'company_owner',
    invitedBy: params.ownerUid,
    joinedAt: now,
  };
  batch.set(memberRef, memberData);

  await batch.commit();

  await logAuditEvent({
    action: 'COMPANY_REGISTERED',
    actorUid: params.ownerUid,
    actorRole: 'company_user',
    targetCollection: 'companies',
    targetId: companyRef.id,
    after: companyData,
  });

  return companyData;
}

export async function getCompany(companyId: string): Promise<CompanyDoc | null> {
  const db = getAdminFirestore();
  const snap = await db.collection('companies').doc(companyId).get();
  if (!snap.exists) return null;
  return snap.data() as CompanyDoc;
}

export async function updateCompanyStatus(params: {
  companyId: string;
  adminUid: string;
  adminRole: 'admin' | 'super_admin';
  input: CompanyStatusUpdateInput;
}): Promise<CompanyDoc> {
  const validated = CompanyStatusUpdateSchema.parse(params.input);
  const db = getAdminFirestore();
  const companyRef = db.collection('companies').doc(params.companyId);
  const snap = await companyRef.get();

  if (!snap.exists) {
    throw new Error(`Company "${params.companyId}" not found.`);
  }

  const before = snap.data() as CompanyDoc;
  const now = new Date().toISOString();

  const updates: Partial<CompanyDoc> = {
    status: validated.status,
    updatedAt: now,
    ...(validated.reason ? { statusReason: validated.reason } : {}),
  };

  await companyRef.update(updates);

  const updatedSnap = await companyRef.get();
  const after = updatedSnap.data() as CompanyDoc;

  await logAuditEvent({
    action: `COMPANY_STATUS_${validated.status.toUpperCase()}`,
    actorUid: params.adminUid,
    actorRole: params.adminRole,
    targetCollection: 'companies',
    targetId: params.companyId,
    before,
    after,
    metadata: { reason: validated.reason },
  });

  return after;
}

export async function listCompanies(status?: string): Promise<CompanyDoc[]> {
  const db = getAdminFirestore();
  let query: FirebaseFirestore.Query = db.collection('companies');
  if (status) {
    query = query.where('status', '==', status);
  }
  const snap = await query.orderBy('createdAt', 'desc').get();
  return snap.docs.map((doc) => doc.data() as CompanyDoc);
}
