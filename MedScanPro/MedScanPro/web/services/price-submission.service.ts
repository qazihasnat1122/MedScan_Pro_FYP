import { getAdminFirestore } from '@/lib/firebase/admin';
import type { PriceSubmissionDoc } from '@/lib/types/models';
import type { PriceReviewInput, PriceSubmissionInput } from '@/lib/validation/batch';
import { PriceReviewSchema, PriceSubmissionSchema } from '@/lib/validation/batch';
import { getCompanyMembership } from './membership.service';
import { getCompany } from './company.service';
import { logAuditEvent } from './audit.service';
import { canSubmitPrice } from '@/lib/types/roles';

export async function submitPrice(params: {
  companyId: string;
  actorUid: string;
  input: PriceSubmissionInput;
}): Promise<PriceSubmissionDoc> {
  const validated = PriceSubmissionSchema.parse(params.input);

  const company = await getCompany(params.companyId);
  if (!company || company.status !== 'approved') {
    throw new Error('Only approved companies can submit price updates.');
  }

  const db = getAdminFirestore();

  let membership = await getCompanyMembership(params.companyId, params.actorUid);
  if (!membership) {
    // Check primary user profile in /users/{uid} as resilient fallback
    const userSnap = await db.collection('users').doc(params.actorUid).get();
    if (userSnap.exists) {
      const userData = userSnap.data();
      if (userData?.companyId === params.companyId && userData?.companyRole) {
        membership = {
          uid: params.actorUid,
          companyId: userData.companyId,
          companyRole: userData.companyRole,
          joinedAt: userData.createdAt || new Date().toISOString(),
        };
      }
    }
  }

  if (!membership || !canSubmitPrice(membership.companyRole)) {
    throw new Error('Unauthorized to submit price updates for this company.');
  }

  // Verify medicine exists in official catalog
  const medSnap = await db.collection('medicines').doc(validated.medicineId).get();
  if (!medSnap.exists) {
    throw new Error(`Medicine "${validated.medicineId}" does not exist in the official catalog.`);
  }

  // Verify company ownership of the medicine: strictly fail closed if not authorized for this company
  const medData = medSnap.data();
  if (!medData?.manufacturerId || medData.manufacturerId !== params.companyId) {
    const error: any = new Error(
      `Forbidden: Medicine "${validated.medicineId}" is owned by manufacturer "${medData?.manufacturerId || 'unassigned'}", not "${params.companyId}".`
    );
    error.statusCode = 403;
    throw error;
  }

  const subRef = db.collection('price_submissions').doc();
  const now = new Date().toISOString();

  const subData: PriceSubmissionDoc = {
    id: subRef.id,
    medicineId: validated.medicineId,
    companyId: params.companyId,
    submittedBy: params.actorUid,
    proposedPrice: validated.proposedPrice,
    ...(validated.justification ? { justification: validated.justification } : {}),
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  };

  await subRef.set(subData);

  await logAuditEvent({
    action: 'PRICE_SUBMISSION_CREATED',
    actorUid: params.actorUid,
    actorRole: membership.companyRole,
    targetCollection: 'price_submissions',
    targetId: subRef.id,
    after: subData,
  });

  return subData;
}

export async function reviewPriceSubmission(params: {
  submissionId: string;
  adminUid: string;
  adminRole: 'admin' | 'super_admin';
  input: PriceReviewInput;
}): Promise<PriceSubmissionDoc> {
  const validated = PriceReviewSchema.parse(params.input);
  const db = getAdminFirestore();
  const subRef = db.collection('price_submissions').doc(params.submissionId);
  const snap = await subRef.get();

  if (!snap.exists) {
    throw new Error(`Price submission "${params.submissionId}" not found.`);
  }

  const before = snap.data() as PriceSubmissionDoc;
  if (before.status !== 'pending') {
    throw new Error(`Submission "${params.submissionId}" is already ${before.status}.`);
  }

  if (validated.status === 'rejected') {
    if (!validated.rejectionReason || !validated.rejectionReason.trim()) {
      throw new Error('A non-empty rejection reason is required when rejecting a price proposal.');
    }
  }

  const now = new Date().toISOString();
  const batch = db.batch();

  const subUpdates: Partial<PriceSubmissionDoc> = {
    status: validated.status,
    reviewedBy: params.adminUid,
    reviewedAt: now,
    updatedAt: now,
    ...(validated.rejectionReason ? { rejectionReason: validated.rejectionReason.trim() } : {}),
  };
  batch.update(subRef, subUpdates);

  let existingPrice: number | null = null;

  // If approved: read previous price, record price history, and update medicines.referencePrice in official catalog
  if (validated.status === 'approved') {
    const medRef = db.collection('medicines').doc(before.medicineId);
    const medSnap = await medRef.get();
    existingPrice = medSnap.exists ? (medSnap.data()?.referencePrice ?? null) : null;

    batch.update(medRef, {
      referencePrice: before.proposedPrice,
      updatedAt: now,
    });

    // Record price history entry with accurate previous price
    const historyRef = db.collection('price_history').doc();
    batch.set(historyRef, {
      id: historyRef.id,
      medicineId: before.medicineId,
      companyId: before.companyId,
      oldPrice: existingPrice,
      newPrice: before.proposedPrice,
      changedBy: params.adminUid,
      submissionId: before.id,
      timestamp: now,
    });
  }

  await batch.commit();

  const updatedSnap = await subRef.get();
  const after = updatedSnap.data() as PriceSubmissionDoc;

  await logAuditEvent({
    action: `PRICE_SUBMISSION_${validated.status.toUpperCase()}`,
    actorUid: params.adminUid,
    actorRole: params.adminRole,
    targetCollection: 'price_submissions',
    targetId: params.submissionId,
    before,
    after,
    metadata: {
      oldReferencePrice: validated.status === 'approved' ? existingPrice : null,
      updatedReferencePrice: validated.status === 'approved' ? before.proposedPrice : null,
      rejectionReason: validated.status === 'rejected' ? validated.rejectionReason : null,
    },
  });

  return after;
}

export async function listPriceSubmissions(params?: {
  companyId?: string;
  status?: string;
}): Promise<PriceSubmissionDoc[]> {
  const db = getAdminFirestore();
  let query: FirebaseFirestore.Query = db.collection('price_submissions');
  if (params?.companyId) {
    query = query.where('companyId', '==', params.companyId);
  }
  if (params?.status) {
    query = query.where('status', '==', params.status);
  }
  const snap = await query.orderBy('createdAt', 'desc').get();
  return snap.docs.map((doc) => doc.data() as PriceSubmissionDoc);
}


