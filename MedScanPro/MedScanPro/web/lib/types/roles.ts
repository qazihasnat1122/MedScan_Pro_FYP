/**
 * Platform and company role definitions.
 * Keep in sync with Firestore security rules.
 */

// ── Platform roles ──────────────────────────────────────────────────────────
export const PLATFORM_ROLES = ['consumer', 'company_user', 'admin', 'super_admin'] as const;
export type PlatformRole = (typeof PLATFORM_ROLES)[number];

// ── Company roles ───────────────────────────────────────────────────────────
export const COMPANY_ROLES = [
  'company_owner',
  'company_admin',
  'regulatory_officer',
  'quality_officer',
  'viewer',
] as const;
export type CompanyRole = (typeof COMPANY_ROLES)[number];

// ── Company approval status ─────────────────────────────────────────────────
export const COMPANY_STATUSES = ['pending', 'approved', 'suspended', 'rejected'] as const;
export type CompanyStatus = (typeof COMPANY_STATUSES)[number];

// ── Submission statuses ─────────────────────────────────────────────────────
export const SUBMISSION_STATUSES = ['pending', 'approved', 'rejected'] as const;
export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number];

// ── Batch statuses (mobile-compatible) ─────────────────────────────────────
export const BATCH_STATUSES = ['active', 'recalled', 'expired', 'pending'] as const;
export type BatchStatus = (typeof BATCH_STATUSES)[number];

// ── Alert levels (mobile-compatible) ───────────────────────────────────────
export const ALERT_LEVELS = ['INFO', 'WARNING', 'CRITICAL'] as const;
export type AlertLevel = (typeof ALERT_LEVELS)[number];

// ── Permission helpers ──────────────────────────────────────────────────────

export function isAdmin(role: PlatformRole): boolean {
  return role === 'admin' || role === 'super_admin';
}

export function isSuperAdmin(role: PlatformRole): boolean {
  return role === 'super_admin';
}

export function canManageCompany(companyRole: CompanyRole): boolean {
  return companyRole === 'company_owner' || companyRole === 'company_admin';
}

export function canSubmitMedicine(companyRole: CompanyRole): boolean {
  return (
    companyRole === 'company_owner' ||
    companyRole === 'company_admin' ||
    companyRole === 'regulatory_officer'
  );
}

export function canSubmitPrice(companyRole: CompanyRole): boolean {
  return canSubmitMedicine(companyRole);
}

export function canSubmitBatch(companyRole: CompanyRole): boolean {
  return (
    companyRole === 'company_owner' ||
    companyRole === 'company_admin' ||
    companyRole === 'regulatory_officer' ||
    companyRole === 'quality_officer'
  );
}

export function canRequestRecall(companyRole: CompanyRole): boolean {
  return (
    companyRole === 'company_owner' ||
    companyRole === 'company_admin' ||
    companyRole === 'regulatory_officer' ||
    companyRole === 'quality_officer'
  );
}

