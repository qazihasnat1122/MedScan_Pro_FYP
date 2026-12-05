import { getAdminFirestore } from '@/lib/firebase/admin';
import type { SuspiciousReportDoc, ReactionReportDoc } from '@/lib/types/models';

/**
 * Mask user identifier for consumer privacy protection.
 * Ensures internal UIDs are not exposed to client sessions unnecessarily.
 */
export function maskReporterId(uid?: string): string {
  if (!uid || typeof uid !== 'string' || uid.trim() === '') {
    return 'Anonymous Reporter';
  }
  const clean = uid.trim();
  if (clean.length <= 6) {
    return `Consumer-${clean}`;
  }
  return `Consumer-${clean.slice(0, 3)}...${clean.slice(-4)}`;
}

/**
 * Normalizes varied timestamp types (ISO string, Firestore Timestamp, Date) to ISO string.
 */
function normalizeDate(val: unknown): string {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val !== null) {
    if ('toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
      return (val as { toDate: () => Date }).toDate().toISOString();
    }
    if ('_seconds' in val) {
      return new Date((val as { _seconds: number })._seconds * 1000).toISOString();
    }
  }
  if (val instanceof Date) return val.toISOString();
  return String(val);
}

/**
 * Lists consumer-reported suspicious packaging and anomaly incidents.
 * Read-only for Admin investigation.
 */
export async function listSuspiciousReports(params?: {
  limit?: number | undefined;
  status?: string | undefined;
}): Promise<SuspiciousReportDoc[]> {
  const db = getAdminFirestore();
  const maxLimit = Math.min(Math.max(params?.limit ?? 50, 1), 100);

  const snapshot = await db.collection('suspiciousReports').get();

  const reports: SuspiciousReportDoc[] = [];

  for (const doc of snapshot.docs) {
    const data = doc.data();
    const rawUserId = data.userId || data.reportedByUserId || '';
    const rawTimestamp = data.submittedAt || data.reportedAt || '';
    const normalizedTime = normalizeDate(rawTimestamp);

    const report: SuspiciousReportDoc = {
      id: doc.id,
      userId: rawUserId,
      maskedReporterId: maskReporterId(rawUserId),
      medicineName: data.medicineName || 'Unspecified Formulation',
      batchNumber: data.batchNumber || 'N/A',
      identifier: data.identifier || '',
      verificationResultCode: data.verificationResultCode || '',
      reason: data.reason || data.notes || data.verificationResultCode || 'No description provided',
      notes: data.notes || '',
      purchaseInfo: data.purchaseInfo || '',
      localPhotoPaths: Array.isArray(data.localPhotoPaths) ? data.localPhotoPaths : [],
      status: data.status || 'Pending Review',
      submittedAt: normalizedTime,
      reportedAt: normalizedTime,
    };

    if (params?.status && params.status !== 'ALL') {
      if (report.status.toLowerCase() !== params.status.toLowerCase()) {
        continue;
      }
    }

    reports.push(report);
  }

  // Sort descending by submission timestamp
  reports.sort((a, b) => {
    const timeA = a.submittedAt ? new Date(a.submittedAt).getTime() : 0;
    const timeB = b.submittedAt ? new Date(b.submittedAt).getTime() : 0;
    return timeB - timeA;
  });

  return reports.slice(0, maxLimit);
}

/**
 * Lists consumer Adverse Drug Reaction (ADR) reports.
 * Read-only for Admin pharmacovigilance surveillance.
 */
export async function listReactionReports(params?: {
  limit?: number | undefined;
  severity?: string | undefined;
}): Promise<ReactionReportDoc[]> {
  const db = getAdminFirestore();
  const maxLimit = Math.min(Math.max(params?.limit ?? 50, 1), 100);

  const snapshot = await db.collection('reactionReports').get();

  const reports: ReactionReportDoc[] = [];

  for (const doc of snapshot.docs) {
    const data = doc.data();
    const rawUserId = data.userId || '';
    const rawTimestamp = data.submittedAt || '';
    const normalizedTime = normalizeDate(rawTimestamp);

    const report: ReactionReportDoc = {
      id: doc.id,
      userId: rawUserId,
      maskedReporterId: maskReporterId(rawUserId),
      medicineName: data.medicineName || 'Unspecified Formulation',
      suspectedReaction: data.suspectedReaction || 'Not specified',
      onsetTime: data.onsetTime || 'Not recorded',
      severity: data.severity || 'Mild',
      localPhotoPaths: Array.isArray(data.localPhotoPaths) ? data.localPhotoPaths : [],
      consentGiven: Boolean(data.consentGiven),
      status: data.status || 'Pending Review',
      submittedAt: normalizedTime,
      additionalNotes: data.additionalNotes || '',
    };

    if (params?.severity && params.severity !== 'ALL') {
      if (report.severity.toLowerCase() !== params.severity.toLowerCase()) {
        continue;
      }
    }

    reports.push(report);
  }

  // Sort descending by submission timestamp
  reports.sort((a, b) => {
    const timeA = a.submittedAt ? new Date(a.submittedAt).getTime() : 0;
    const timeB = b.submittedAt ? new Date(b.submittedAt).getTime() : 0;
    return timeB - timeA;
  });

  return reports.slice(0, maxLimit);
}
