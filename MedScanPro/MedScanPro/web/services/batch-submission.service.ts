import { getAdminFirestore } from '@/lib/firebase/admin';
import type { BatchDoc, BatchSubmissionDoc } from '@/lib/types/models';
import type { BatchReviewInput, BatchSubmissionInput } from '@/lib/validation/batch';
import { BatchReviewSchema, BatchSubmissionSchema } from '@/lib/validation/batch';
import { getCompanyMembership } from './membership.service';
import { getCompany } from './company.service';
import { logAuditEvent } from './audit.service';
import { canSubmitBatch } from '@/lib/types/roles';

export async function submitBatch(params: {
  companyId: string;
  actorUid: string;
  input: BatchSubmissionInput;
}): Promise<BatchSubmissionDoc> {
  const validated = BatchSubmissionSchema.parse(params.input);

  // Validate dates: manufacturing date must be before expiry date
  if (new Date(validated.manufacturingDate) >= new Date(validated.expiryDate)) {
    throw new Error('Manufacturing date must be earlier than expiry date.');
  }

  const company = await getCompany(params.companyId);
  if (!company || company.status !== 'approved') {
    throw new Error('Only approved companies can submit batches.');
  }

  const db = getAdminFirestore();
  const userSnap = await db.collection('users').doc(params.actorUid).get();
  const platformRole = userSnap.data()?.platformRole;
  const isPlatformAdmin = platformRole === 'admin' || platformRole === 'super_admin';

  let actorRole = 'regulatory_officer';
  if (!isPlatformAdmin) {
    const membership = await getCompanyMembership(params.companyId, params.actorUid);
    if (!membership || !canSubmitBatch(membership.companyRole)) {
      throw new Error('Unauthorized to submit batches for this company.');
    }
    actorRole = membership.companyRole;
  }

  // Check medicine exists
  const medSnap = await db.collection('medicines').doc(validated.medicineId).get();
  if (!medSnap.exists) {
    throw new Error(`Medicine "${validated.medicineId}" does not exist in the official catalog.`);
  }

  // Check duplicate batchNumber for same medicine
  const existingBatch = await db
    .collection('batches')
    .where('medicineId', '==', validated.medicineId)
    .where('batchNumber', '==', validated.batchNumber)
    .limit(1)
    .get();

  if (!existingBatch.empty) {
    throw new Error(`Batch number "${validated.batchNumber}" already exists for this medicine.`);
  }

  const subRef = db.collection('batch_submissions').doc();
  const now = new Date().toISOString();

  // Note: NEVER writes directly to /batches
  const subData: BatchSubmissionDoc = {
    id: subRef.id,
    batchNumber: validated.batchNumber,
    medicineId: validated.medicineId,
    manufacturerId: params.companyId,
    identifiers: validated.identifiers,
    manufacturingDate: validated.manufacturingDate,
    expiryDate: validated.expiryDate,
    submittedBy: params.actorUid,
    companyId: params.companyId,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  };

  await subRef.set(subData);

  await logAuditEvent({
    action: 'BATCH_SUBMISSION_CREATED',
    actorUid: params.actorUid,
    actorRole,
    targetCollection: 'batch_submissions',
    targetId: subRef.id,
    after: subData,
  });

  return subData;
}

export async function reviewBatchSubmission(params: {
  submissionId: string;
  adminUid: string;
  adminRole: 'admin' | 'super_admin';
  input: BatchReviewInput;
}): Promise<BatchSubmissionDoc> {
  const validated = BatchReviewSchema.parse(params.input);
  const db = getAdminFirestore();
  const subRef = db.collection('batch_submissions').doc(params.submissionId);
  const snap = await subRef.get();

  if (!snap.exists) {
    throw new Error(`Batch submission "${params.submissionId}" not found.`);
  }

  const before = snap.data() as BatchSubmissionDoc;
  if (before.status !== 'pending') {
    throw new Error(`Submission "${params.submissionId}" is already ${before.status}.`);
  }

  const now = new Date().toISOString();
  const batch = db.batch();

  const subUpdates: Partial<BatchSubmissionDoc> = {
    status: validated.status,
    reviewedBy: params.adminUid,
    reviewedAt: now,
    updatedAt: now,
    ...(validated.rejectionReason ? { rejectionReason: validated.rejectionReason } : {}),
  };
  batch.update(subRef, subUpdates);

  // If approved: publish to /batches preserving exact mobile compatibility
  if (validated.status === 'approved') {
    const batchDocRef = db.collection('batches').doc(params.submissionId);
    const officialBatch: BatchDoc = {
      id: batchDocRef.id,
      batchNumber: before.batchNumber,
      medicineId: before.medicineId,
      manufacturerId: before.manufacturerId,
      identifiers: before.identifiers, // string[]
      manufacturingDate: before.manufacturingDate,
      expiryDate: before.expiryDate,
      status: 'active', // Mobile expects 'active'
      createdAt: before.createdAt,
      updatedAt: now,
    };
    batch.set(batchDocRef, officialBatch);
  }

  await batch.commit();

  const updatedSnap = await subRef.get();
  const after = updatedSnap.data() as BatchSubmissionDoc;

  await logAuditEvent({
    action: `BATCH_SUBMISSION_${validated.status.toUpperCase()}`,
    actorUid: params.adminUid,
    actorRole: params.adminRole,
    targetCollection: 'batch_submissions',
    targetId: params.submissionId,
    before,
    after,
    metadata: {
      publishedToBatches: validated.status === 'approved',
      ...(validated.rejectionReason ? { rejectionReason: validated.rejectionReason } : {}),
    },
  });

  return after;
}

export async function listBatchSubmissions(params?: {
  companyId?: string;
  status?: string;
}): Promise<BatchSubmissionDoc[]> {
  const db = getAdminFirestore();
  let query: FirebaseFirestore.Query = db.collection('batch_submissions');
  if (params?.companyId) {
    query = query.where('companyId', '==', params.companyId);
  }
  if (params?.status) {
    query = query.where('status', '==', params.status);
  }
  const snap = await query.orderBy('createdAt', 'desc').get();
  return snap.docs.map((doc) => doc.data() as BatchSubmissionDoc);
}

export async function listOfficialBatches(params?: {
  medicineId?: string;
  manufacturerId?: string;
}): Promise<BatchDoc[]> {
  const db = getAdminFirestore();
  let query: FirebaseFirestore.Query = db.collection('batches');
  if (params?.medicineId) {
    query = query.where('medicineId', '==', params.medicineId);
  }
  if (params?.manufacturerId) {
    query = query.where('manufacturerId', '==', params.manufacturerId);
  }
  const snap = await query.orderBy('createdAt', 'desc').get();
  return snap.docs.map((doc) => doc.data() as BatchDoc);
}


