import { getAdminFirestore } from '@/lib/firebase/admin';
import type { AuditLogDoc } from '@/lib/types/models';

export async function logAuditEvent(params: {
  action: string;
  actorUid: string;
  actorRole: string;
  targetCollection: string;
  targetId?: string;
  before?: unknown;
  after?: unknown;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  const db = getAdminFirestore();
  const docRef = db.collection('audit_logs').doc();

  const auditEntry: AuditLogDoc = {
    id: docRef.id,
    action: params.action,
    actorUid: params.actorUid,
    actorRole: params.actorRole,
    targetCollection: params.targetCollection,
    ...(params.targetId ? { targetId: params.targetId } : {}),
    ...(params.before !== undefined ? { before: params.before } : {}),
    ...(params.after !== undefined ? { after: params.after } : {}),
    ...(params.metadata ? { metadata: params.metadata } : {}),
    timestamp: new Date().toISOString(),
  };

  await docRef.set(auditEntry);
}

export async function listAuditLogs(params?: {
  limit?: number;
  action?: string;
  actorUid?: string;
}): Promise<AuditLogDoc[]> {
  const db = getAdminFirestore();
  let query: FirebaseFirestore.Query = db.collection('audit_logs').orderBy('timestamp', 'desc');

  if (params?.action) {
    query = query.where('action', '==', params.action);
  }
  if (params?.actorUid) {
    query = query.where('actorUid', '==', params.actorUid);
  }

  const snap = await query.limit(params?.limit || 50).get();
  return snap.docs.map((doc) => doc.data() as AuditLogDoc);
}
