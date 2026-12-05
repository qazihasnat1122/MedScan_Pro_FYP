/**
 * Firestore document types — web layer.
 * Field names MUST match mobile (Flutter) models exactly.
 * See W2 audit: mobile-compatible type contracts.
 */
import type { Timestamp } from 'firebase-admin/firestore';
import type {
  PlatformRole,
  CompanyRole,
  CompanyStatus,
  SubmissionStatus,
  BatchStatus,
  AlertLevel,
} from './roles';

// ── User ─────────────────────────────────────────────────────────────────────
export interface UserDoc {
  uid: string;
  email: string;
  displayName?: string;
  platformRole: PlatformRole;
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

// ── Company ───────────────────────────────────────────────────────────────────
export interface CompanyDoc {
  id: string;
  companyName: string;
  registrationNumber: string;
  address: string;
  contactEmail: string;
  contactPhone?: string;
  website?: string;
  status: CompanyStatus;
  ownerId: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
  approvedAt?: string; // ISO
  approvedBy?: string; // uid
}

// ── Company Member ────────────────────────────────────────────────────────────
// Path: companies/{companyId}/members/{uid}
export interface CompanyMemberDoc {
  uid: string;
  companyId: string;
  companyRole: CompanyRole;
  invitedBy?: string;
  joinedAt: string; // ISO
}

// ── Medicine (published, mobile-compatible) ───────────────────────────────────
// Collection: /medicines
export interface MedicineDoc {
  id: string;
  medicineName: string;
  genericName: string;
  brandName: string;
  companyName: string;
  manufacturerId: string; // = companyId for W2 companies
  strength: string;
  dosageForm: string;
  registrationInfo: string;
  packSize: string;
  indications: string;
  storageCondition: string;
  precautions: string;
  description: string;
  referencePrice: number; // MUST stay number for mobile compatibility
  status: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

// ── Medicine Submission (pending review) ──────────────────────────────────────
// Collection: /medicine_submissions
export interface MedicineSubmissionDoc
  extends Omit<MedicineDoc, 'id' | 'status' | 'createdAt' | 'updatedAt'> {
  id: string;
  submittedBy: string; // uid
  companyId: string;
  status: SubmissionStatus;
  reviewedBy?: string; // uid
  reviewedAt?: string; // ISO
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

// ── Batch (published, mobile-compatible) ──────────────────────────────────────
// Collection: /batches
export interface BatchDoc {
  id: string;
  batchNumber: string;
  medicineId: string;
  manufacturerId: string;
  identifiers: string[]; // QR/barcode values — MUST stay string[] for mobile
  manufacturingDate: string; // ISO
  expiryDate: string; // ISO
  status: BatchStatus;
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

// ── Batch Submission ──────────────────────────────────────────────────────────
// Collection: /batch_submissions
export interface BatchSubmissionDoc extends Omit<BatchDoc, 'id' | 'status' | 'createdAt' | 'updatedAt'> {
  id: string;
  submittedBy: string;
  companyId: string;
  status: SubmissionStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

// ── Price Submission ──────────────────────────────────────────────────────────
// Collection: /price_submissions
export interface PriceSubmissionDoc {
  id: string;
  medicineId: string;
  companyId: string;
  submittedBy: string;
  proposedPrice: number;
  justification?: string;
  status: SubmissionStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

// ── Alert (mobile-compatible) ─────────────────────────────────────────────────
// Collection: /alerts
export interface AlertDoc {
  id: string;
  title: string;      // MUST stay string
  message: string;    // MUST stay string
  level: AlertLevel;  // MUST stay 'INFO'|'WARNING'|'CRITICAL'
  createdAt: Timestamp | string; // Firestore Timestamp on server; ISO on client
  createdBy?: string;
  relatedMedicineId?: string;
  relatedBatchId?: string;
}

// ── Recall Request ────────────────────────────────────────────────────────────
// Collection: /recall_requests
export interface RecallRequestDoc {
  id: string;
  batchId: string;
  medicineId: string;
  companyId: string;
  requestedBy: string;
  reason: string;
  status: 'pending' | 'approved' | 'executed' | 'rejected';
  executedBy?: string;
  executedAt?: string;
  createdAt: string;
  updatedAt: string;
}

// ── Audit Log ─────────────────────────────────────────────────────────────────
// Collection: /audit_logs — server-only writes, NO client access
export interface AuditLogDoc {
  id: string;
  action: string;
  actorUid: string;
  actorRole: string;
  targetCollection: string;
  targetId?: string;
  before?: unknown;
  after?: unknown;
  metadata?: Record<string, unknown>;
  timestamp: string; // ISO
}

// ── Suspicious Medicine Report ──────────────────────────────────────────────
// Collection: /suspiciousReports — mobile consumer incident submissions
export interface SuspiciousReportDoc {
  id: string;
  userId?: string;
  reportedByUserId?: string;
  maskedReporterId?: string;
  medicineName: string;
  batchNumber?: string;
  identifier?: string;
  verificationResultCode?: string;
  reason?: string;
  notes?: string;
  purchaseInfo?: string;
  localPhotoPaths?: string[];
  status: string; // Submitted | Under Review | PENDING_REVIEW | Reviewed | Closed
  submittedAt?: string; // ISO string
  reportedAt?: string; // Formatted or ISO
}

// ── Adverse Drug Reaction (ADR) Report ──────────────────────────────────────
// Collection: /reactionReports — consumer clinical pharmacovigilance reports
export interface ReactionReportDoc {
  id: string;
  userId?: string;
  maskedReporterId?: string;
  medicineName: string;
  suspectedReaction: string;
  onsetTime: string;
  severity: 'Mild' | 'Moderate' | 'Severe' | string;
  localPhotoPaths?: string[];
  consentGiven: boolean;
  status: 'Pending Review' | 'Reviewed' | 'Closed' | string;
  submittedAt: string; // ISO string
  additionalNotes?: string;
}

