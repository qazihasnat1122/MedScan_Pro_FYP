import { getAdminFirestore } from '@/lib/firebase/admin';
import type { MedicineDoc, MedicineSubmissionDoc } from '@/lib/types/models';
import type { MedicineReviewInput, MedicineSubmissionInput } from '@/lib/validation/medicine';
import { MedicineReviewSchema, MedicineSubmissionSchema } from '@/lib/validation/medicine';
import { getCompanyMembership } from './membership.service';
import { getCompany } from './company.service';
import { logAuditEvent } from './audit.service';
import { canSubmitMedicine } from '@/lib/types/roles';

export async function submitMedicine(params: {
  companyId: string;
  actorUid: string;
  input: MedicineSubmissionInput;
}): Promise<MedicineSubmissionDoc> {
  const validated = MedicineSubmissionSchema.parse(params.input);

  // 1. Check company approval status
  const company = await getCompany(params.companyId);
  if (!company) {
    throw new Error(`Company "${params.companyId}" does not exist.`);
  }
  if (company.status !== 'approved') {
    throw new Error(`Company "${params.companyId}" is "${company.status}". Only approved companies can submit medicines.`);
  }

  // 2. Check user membership & role
  const db = getAdminFirestore();
  const userSnap = await db.collection('users').doc(params.actorUid).get();
  const platformRole = userSnap.data()?.platformRole;
  const isPlatformAdmin = platformRole === 'admin' || platformRole === 'super_admin';

  let actorRole = 'regulatory_officer';
  if (!isPlatformAdmin) {
    const membership = await getCompanyMembership(params.companyId, params.actorUid);
    if (!membership) {
      throw new Error(`User "${params.actorUid}" is not a member of company "${params.companyId}".`);
    }
    if (!canSubmitMedicine(membership.companyRole)) {
      throw new Error(`Company role "${membership.companyRole}" is not authorized to submit medicines.`);
    }
    actorRole = membership.companyRole;
  }

  const subRef = db.collection('medicine_submissions').doc();
  const now = new Date().toISOString();

  // Note: NEVER writes directly to /medicines
  const submissionData: MedicineSubmissionDoc = {
    id: subRef.id,
    companyId: params.companyId,
    manufacturerId: params.companyId,
    submittedBy: params.actorUid,
    status: 'pending',
    medicineName: validated.medicineName,
    genericName: validated.genericName,
    brandName: validated.brandName,
    companyName: validated.companyName,
    strength: validated.strength,
    dosageForm: validated.dosageForm,
    registrationInfo: validated.registrationInfo,
    referencePrice: validated.referencePrice, // double/number preserved for mobile
    packSize: validated.packSize,
    indications: validated.indications,
    storageCondition: validated.storageCondition,
    precautions: validated.precautions,
    description: validated.description,
    createdAt: now,
    updatedAt: now,
  };

  await subRef.set(submissionData);

  await logAuditEvent({
    action: 'MEDICINE_SUBMISSION_CREATED',
    actorUid: params.actorUid,
    actorRole,
    targetCollection: 'medicine_submissions',
    targetId: subRef.id,
    after: submissionData,
  });

  return submissionData;
}

export async function reviewMedicineSubmission(params: {
  submissionId: string;
  adminUid: string;
  adminRole: 'admin' | 'super_admin';
  input: MedicineReviewInput;
}): Promise<MedicineSubmissionDoc> {
  const validated = MedicineReviewSchema.parse(params.input);
  const db = getAdminFirestore();
  const subRef = db.collection('medicine_submissions').doc(params.submissionId);
  const snap = await subRef.get();

  if (!snap.exists) {
    throw new Error(`Submission "${params.submissionId}" not found.`);
  }

  const before = snap.data() as MedicineSubmissionDoc;
  if (before.status !== 'pending') {
    throw new Error(`Submission "${params.submissionId}" is already ${before.status}.`);
  }

  const now = new Date().toISOString();
  const batch = db.batch();

  const subUpdates: Partial<MedicineSubmissionDoc> = {
    status: validated.status,
    reviewedBy: params.adminUid,
    reviewedAt: now,
    updatedAt: now,
    ...(validated.rejectionReason ? { rejectionReason: validated.rejectionReason } : {}),
  };

  batch.update(subRef, subUpdates);

  // If approved: publish to official /medicines catalog preserving mobile compatibility
  if (validated.status === 'approved') {
    const medRef = db.collection('medicines').doc(params.submissionId);
    const officialMed: MedicineDoc = {
      id: medRef.id,
      manufacturerId: before.companyId, // Mobile uses manufacturerId for companyId
      companyName: before.companyName,
      brandName: before.brandName,
      medicineName: before.medicineName,
      genericName: before.genericName,
      strength: before.strength,
      dosageForm: before.dosageForm,
      registrationInfo: before.registrationInfo,
      referencePrice: before.referencePrice, // Must stay number/double
      packSize: before.packSize,
      indications: before.indications,
      storageCondition: before.storageCondition,
      precautions: before.precautions,
      description: before.description,
      status: 'approved',
      createdAt: before.createdAt,
      updatedAt: now,
    };
    batch.set(medRef, officialMed);
  }

  await batch.commit();

  const updatedSnap = await subRef.get();
  const after = updatedSnap.data() as MedicineSubmissionDoc;

  await logAuditEvent({
    action: `MEDICINE_SUBMISSION_${validated.status.toUpperCase()}`,
    actorUid: params.adminUid,
    actorRole: params.adminRole,
    targetCollection: 'medicine_submissions',
    targetId: params.submissionId,
    before,
    after,
    metadata: {
      publishedToMedicines: validated.status === 'approved',
      ...(validated.rejectionReason ? { rejectionReason: validated.rejectionReason } : {}),
    },
  });

  return after;
}

export async function listMedicineSubmissions(params?: {
  companyId?: string;
  status?: string;
}): Promise<MedicineSubmissionDoc[]> {
  const db = getAdminFirestore();
  let query: FirebaseFirestore.Query = db.collection('medicine_submissions');
  if (params?.companyId) {
    query = query.where('companyId', '==', params.companyId);
  }
  if (params?.status) {
    query = query.where('status', '==', params.status);
  }
  const snap = await query.orderBy('createdAt', 'desc').get();
  return snap.docs.map((doc) => doc.data() as MedicineSubmissionDoc);
}

export async function listOfficialMedicines(params?: {
  companyId?: string;
}): Promise<MedicineDoc[]> {
  const db = getAdminFirestore();
  let query: FirebaseFirestore.Query = db.collection('medicines');
  if (params?.companyId) {
    query = query.where('manufacturerId', '==', params.companyId);
  }
  const snap = await query.orderBy('createdAt', 'desc').get();
  return snap.docs.map((doc) => doc.data() as MedicineDoc);
}
