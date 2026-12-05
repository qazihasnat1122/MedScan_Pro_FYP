# W4 Pre-Implementation System Audit & Gap Analysis

**Project:** MedScan Pro  
**Phase:** W4 — Central Admin Portal  
**Date:** 2026-11-14  
**Author:** Senior Full-Stack Architect & Security Engineer  

---

## 1. Executive Summary

This pre-implementation audit inspects the current repository state across `web/`, `medscan_mobile/`, `medscan_web/`, and `functions/` following the accepted completion of W1, W2, and W3.

The foundation for the Central Admin Portal is primed:
- Next.js 14 App Router, TypeScript strict mode, and Tailwind CSS healthcare design system are active.
- Core multi-tenant backend services in `web/services/` already contain administrative review logic (`updateCompanyStatus`, `reviewMedicineSubmission`, `reviewPriceSubmission`, `reviewBatchSubmission`, `executeRecall`, `createAlert`, `logAuditEvent`).
- Server-side Firebase Admin SDK and HttpOnly session cookies are established.
- Crucially, **zero modifications will be made to `medscan_mobile/`**, and mobile-facing Firestore contracts (`medicines.referencePrice`, `batches.status`, `alerts.title`, `alerts.message`, `alerts.level`, `alerts.createdAt`) will remain 100% compatible and intact.

---

## 2. Inventory of Existing Admin Services & Capabilities

Inspection of `web/services/`:

1. **`company.service.ts`**:
   - `updateCompanyStatus`: Supports updating company status (`pending`, `approved`, `suspended`, `rejected`), records reason, validates admin permissions, and creates audit log entries.
   - `listCompanies`: Supports fetching companies filtered by status.
2. **`medicine-submission.service.ts`**:
   - `reviewMedicineSubmission`: Supports `approved` and `rejected` transitions. On approval, safely publishes to `/medicines` with mobile-compatible field formatting.
   - `listMedicineSubmissions`: Supports querying submissions by status.
3. **`price-submission.service.ts`**:
   - `reviewPriceSubmission`: Supports `approved` and `rejected` transitions. On approval, updates `medicines.referencePrice` and writes an immutable entry to `price_history`.
4. **`batch-submission.service.ts`**:
   - `reviewBatchSubmission`: Supports `approved` and `rejected`. On approval, publishes to `/batches` with `status: 'active'`.
5. **`alert-recall.service.ts`**:
   - `executeRecall`: Updates `batches.status = 'recalled'`, writes to `/alerts` with `level: 'CRITICAL'`, and updates `recall_requests`.
   - `createAlert`: Creates platform-wide public safety alert in `/alerts` with mobile-compatible fields.
6. **`audit.service.ts`**:
   - `logAuditEvent`: Immutable audit logging using Admin SDK. Needs query/list support for the Admin Audit Log Explorer.

---

## 3. Gaps to Implement for W4

1. **Admin Layout & Navigation (`web/app/admin/layout.tsx`):**
   - Distinct administrative operations shell (market green and medical blue styling, platform overview, quick queues, security indicators).
2. **Admin Portal Routes (`web/app/admin/*`):**
   - `/admin/dashboard` — Platform-wide statistics (pending approvals, active medicines, batch oversight, open safety notices, system health).
   - `/admin/companies` — Company accreditation, pending registrations review, status governance (`approved`, `suspended`, `rejected`).
   - `/admin/medicines` — Staged medicine submissions queue and review center.
   - `/admin/prices` — Statutory price adjustment review and comparison center.
   - `/admin/batches` — Production batch serialization oversight.
   - `/admin/recalls` — Urgent recall requests review and execution.
   - `/admin/safety-alerts` — Public safety alert creation and monitoring center.
   - `/admin/users` — Administrative and company personnel governance.
   - `/admin/audit-logs` — Tamper-resistant audit log explorer.
   - `/admin/reports` — Analytics and regulatory throughput reporting.
   - `/admin/settings` — System and compliance governance settings.
3. **Admin APIs & Extension:**
   - Extend `audit.service.ts` with `listAuditLogs` to support the audit explorer.
   - Extend `alert-recall.service.ts` with `listRecallRequests` and `listAlerts`.
   - Extend `batch-submission.service.ts` with `listBatchSubmissions` and `listBatches`.
   - Add `/api/admin/dashboard` for live platform metrics.
   - Add admin review API routes with CSRF and admin authorization checks.
4. **Security & Role Enforcement:**
   - Middleware and API guards enforcing `platformRole === 'admin' || platformRole === 'super_admin'`.
5. **Automated Testing Suite:**
   - W4 admin workflow tests, role boundary tests, and mobile contract regression tests.

---

## 4. Implementation Phasing

- **Phase A:** Pre-Implementation Audit & Architecture Documentation (Done)
- **Phase B:** Admin Backend Services Extension & API Routes
- **Phase C:** Admin Portal Shell Layout & Navigation
- **Phase D:** Core Governance Views (Dashboard, Companies, Medicines, Prices)
- **Phase E:** Safety & Traceability Views (Batches, Recalls, Safety Alerts)
- **Phase F:** Platform Operations Views (Users, Audit Logs, Reports, Settings)
- **Phase G:** Testing, Validation & Final W4 Acceptance Documentation
