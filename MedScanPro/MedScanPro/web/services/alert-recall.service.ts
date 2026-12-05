import { getAdminFirestore } from '@/lib/firebase/admin';
import type { AlertDoc, RecallRequestDoc } from '@/lib/types/models';
import type { AlertCreationInput } from '@/lib/validation/alert';
import type { RecallExecutionInput, RecallRequestInput } from '@/lib/validation/batch';
import { AlertCreationSchema } from '@/lib/validation/alert';
import { RecallExecutionSchema, RecallRequestSchema } from '@/lib/validation/batch';
import { getCompanyMembership } from './membership.service';
import { getCompany } from './company.service';
import { logAuditEvent } from './audit.service';
import { canRequestRecall } from '@/lib/types/roles';

export async function requestRecall(params: {
  companyId: string;
  actorUid: string;
  input: RecallRequestInput;
}): Promise<RecallRequestDoc> {
  const validated = RecallRequestSchema.parse(params.input);

  const company = await getCompany(params.companyId);
  if (!company || company.status !== 'approved') {
    throw new Error('Only approved companies can submit recall requests.');
  }

  const membership = await getCompanyMembership(params.companyId, params.actorUid);
  if (!membership || !canRequestRecall(membership.companyRole)) {
    throw new Error('Unauthorized to request recalls for this company.');
  }

  const db = getAdminFirestore();

  // Verify batch exists
  const batchSnap = await db.collection('batches').doc(validated.batchId).get();
  if (!batchSnap.exists) {
    throw new Error(`Batch "${validated.batchId}" does not exist.`);
  }

  const reqRef = db.collection('recall_requests').doc();
  const now = new Date().toISOString();

  const reqData: RecallRequestDoc = {
    id: reqRef.id,
    batchId: validated.batchId,
    medicineId: validated.medicineId,
    companyId: params.companyId,
    requestedBy: params.actorUid,
    reason: validated.reason,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  };

  await reqRef.set(reqData);

  await logAuditEvent({
    action: 'RECALL_REQUEST_CREATED',
    actorUid: params.actorUid,
    actorRole: membership.companyRole,
    targetCollection: 'recall_requests',
    targetId: reqRef.id,
    after: reqData,
  });

  return reqData;
}

export async function executeRecall(params: {
  recallRequestId: string;
  adminUid: string;
  adminRole: 'admin' | 'super_admin';
  input: RecallExecutionInput;
}): Promise<RecallRequestDoc> {
  const validated = RecallExecutionSchema.parse(params.input);
  const db = getAdminFirestore();
  const reqRef = db.collection('recall_requests').doc(params.recallRequestId);
  const snap = await reqRef.get();

  if (!snap.exists) {
    throw new Error(`Recall request "${params.recallRequestId}" not found.`);
  }

  const before = snap.data() as RecallRequestDoc;
  if (before.status !== 'pending') {
    throw new Error(`Recall request "${params.recallRequestId}" is already ${before.status}.`);
  }

  const now = new Date().toISOString();
  const batch = db.batch();

  if (validated.action === 'approve_and_execute') {
    // 1. Update recall request to executed
    batch.update(reqRef, {
      status: 'executed',
      executedBy: params.adminUid,
      executedAt: now,
      updatedAt: now,
    });

    // 2. Update official batch status to 'recalled' (mobile-compatible field)
    const batchRef = db.collection('batches').doc(before.batchId);
    batch.update(batchRef, {
      status: 'recalled',
      updatedAt: now,
    });

    // 3. Create mobile-compatible public safety alert
    const alertRef = db.collection('alerts').doc();
    const alertData: AlertDoc = {
      id: alertRef.id,
      title: `URGENT RECALL: Batch ${before.batchId}`,
      message: `Recall issued for medicine ID ${before.medicineId}, batch ${before.batchId}. Reason: ${before.reason}`,
      level: 'CRITICAL', // INFO, WARNING, CRITICAL
      createdAt: now,
      createdBy: params.adminUid,
      relatedMedicineId: before.medicineId,
      relatedBatchId: before.batchId,
    };
    batch.set(alertRef, alertData);
  } else {
    // Rejected
    batch.update(reqRef, {
      status: 'rejected',
      updatedAt: now,
      ...(validated.rejectionReason ? { rejectionReason: validated.rejectionReason } : {}),
    });
  }

  await batch.commit();

  const updatedSnap = await reqRef.get();
  const after = updatedSnap.data() as RecallRequestDoc;

  await logAuditEvent({
    action: validated.action === 'approve_and_execute' ? 'RECALL_EXECUTED' : 'RECALL_REJECTED',
    actorUid: params.adminUid,
    actorRole: params.adminRole,
    targetCollection: 'recall_requests',
    targetId: params.recallRequestId,
    before,
    after,
  });

  return after;
}

export async function createAlert(params: {
  adminUid: string;
  adminRole: 'admin' | 'super_admin';
  input: AlertCreationInput;
}): Promise<AlertDoc> {
  const validated = AlertCreationSchema.parse(params.input);
  const db = getAdminFirestore();
  const alertRef = db.collection('alerts').doc();
  const now = new Date().toISOString();

  // Mobile contract: title (string), message (string), level (INFO|WARNING|CRITICAL), createdAt
  const alertData: AlertDoc = {
    id: alertRef.id,
    title: validated.title,
    message: validated.message,
    level: validated.level,
    createdAt: now,
    createdBy: params.adminUid,
    ...(validated.relatedMedicineId ? { relatedMedicineId: validated.relatedMedicineId } : {}),
    ...(validated.relatedBatchId ? { relatedBatchId: validated.relatedBatchId } : {}),
  };

  await alertRef.set(alertData);

  await logAuditEvent({
    action: 'ALERT_CREATED',
    actorUid: params.adminUid,
    actorRole: params.adminRole,
    targetCollection: 'alerts',
    targetId: alertRef.id,
    after: alertData,
  });

  return alertData;
}

export async function listRecallRequests(params?: {
  companyId?: string;
  status?: string;
}): Promise<RecallRequestDoc[]> {
  const db = getAdminFirestore();
  let query: FirebaseFirestore.Query = db.collection('recall_requests');
  if (params?.companyId) {
    query = query.where('companyId', '==', params.companyId);
  }
  if (params?.status) {
    query = query.where('status', '==', params.status);
  }
  const snap = await query.orderBy('createdAt', 'desc').get();
  return snap.docs.map((doc) => doc.data() as RecallRequestDoc);
}

export async function listAlerts(): Promise<AlertDoc[]> {
  const db = getAdminFirestore();
  const snap = await db.collection('alerts').orderBy('createdAt', 'desc').get();
  return snap.docs.map((doc) => doc.data() as AlertDoc);
}


