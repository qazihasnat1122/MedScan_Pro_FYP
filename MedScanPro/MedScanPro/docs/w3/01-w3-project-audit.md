# W3 Project Audit & Baseline Verification

**Project:** MedScan Pro  
**Phase:** W3 — Pharmaceutical Company Portal  
**Date:** 2026-11-14  
**Auditor / Architect:** Senior Full-Stack & Security Engineer  

---

## 1. Executive Baseline & Verification

A thorough inspection of the repository was completed following the completion and acceptance of W2. The W2 foundation is in place under `web/`, providing strict TypeScript compilation, Firebase Admin and Client SDK initialization, session cookie management, multi-tenant RBAC models, Firestore/Storage security rules, and all seven backend submission services.

### Repository Environment State:
- **Framework:** Next.js 14.2.18 (App Router)
- **Node.js:** v24.11.1
- **React / React-DOM:** ^18.3.1
- **TypeScript:** ^5.6.3 (Strict mode enabled, passes with 0 errors)
- **Firebase Client SDK:** ^10.14.1
- **Firebase Admin SDK:** ^12.7.0 (server-only)
- **Validation:** Zod ^3.23.8
- **Mobile Project:** `medscan_mobile/` intact and read-only.
- **Legacy Web Project:** `medscan_web/` intact and unmodified.

---

## 2. Review of Existing Services

The seven W2 services in `web/services/` were audited for function signatures, exports, and multi-tenant isolation:

1. **`company.service.ts`**:
   - `registerCompany(params: { input: CompanyRegistrationInput; ownerUid: string })`: Validates registration input with Zod, checks duplicate registration numbers in Firestore, creates company with `status: 'pending'`, assigns the creator as `company_owner` in `companies/{id}/members/{uid}`, and logs audit event.
   - `getCompany(companyId: string)`: Retrieves company document.
   - `updateCompanyStatus(params: { companyId, adminUid, adminRole, input })`: Updates company status (`pending`, `approved`, `suspended`, `rejected`).
   - `listCompanies(status?: string)`: Retrieves companies by status.

2. **`membership.service.ts`**:
   - `getCompanyMembership(companyId: string, uid: string)`: Checks if a user belongs to a specific company and retrieves their role (`company_owner`, `company_admin`, `regulatory_officer`, `quality_officer`, `viewer`).
   - `addCompanyMember(params: { companyId, uid, companyRole, actorUid })`: Adds member to company subcollection with audit logging.
   - `listCompanyMembers(companyId: string)`: Retrieves all members for a company.

3. **`medicine-submission.service.ts`**:
   - `submitMedicine(params: { companyId, actorUid, input })`: Enforces company approval status (`status === 'approved'`), verifies user membership and submission permission (`canSubmitMedicine`), writes to `medicine_submissions` (never directly to `/medicines`), and creates an audit record.
   - `reviewMedicineSubmission(params: { submissionId, adminUid, adminRole, input })`: Approves or rejects submission; on approval, publishes to official `/medicines` catalog preserving mobile-compatible fields.
   - `listMedicineSubmissions(params: { companyId?: string; status?: string })`: Lists submissions filtered by company and/or status.

4. **`price-submission.service.ts`**:
   - `submitPrice(params: { companyId, actorUid, input })`: Verifies approved company status and `canSubmitPrice` role, verifies medicine exists in official catalog, creates `price_submissions` record with proposed price.
   - `reviewPriceSubmission(params: { submissionId, adminUid, adminRole, input })`: On approval, updates `medicines.referencePrice` (mobile contract) and adds an entry to `price_history`.

5. **`batch-submission.service.ts`**:
   - `submitBatch(params: { companyId, actorUid, input })`: Validates manufacturing date is before expiry date, verifies approved company, prevents duplicate `batchNumber` for the same medicine in `/batches`, stages in `batch_submissions`.
   - `reviewBatchSubmission(params: { submissionId, adminUid, adminRole, input })`: On approval, creates document in `/batches` with `status: 'active'`, preserving mobile contracts.

6. **`alert-recall.service.ts`**:
   - `requestRecall(params: { companyId, actorUid, input })`: Validates batch exists, checks `canRequestRecall` permission, writes to `recall_requests` with `status: 'pending'`.
   - `executeRecall(params: { recallRequestId, adminUid, adminRole, input })`: Administrative approval updates `batches.status = 'recalled'` and publishes emergency safety alert to `/alerts` (mobile contract).
   - `createAlert(params: { adminUid, adminRole, input })`: Creates official alert in `/alerts`.

7. **`audit.service.ts`**:
   - `logAuditEvent(params)`: Writes immutable audit record to `audit_logs` using Admin SDK (client direct write is blocked by `firestore.rules`).

---

## 3. Existing Security & Auth Flow

- **Session Handling:** `web/lib/auth/session.ts` handles minting and verification of `__medscan_session` HttpOnly cookie via Firebase Admin Auth.
- **Middleware:** `web/middleware.ts` enforces authentication on `/company/*`, `/admin/*`, `/dashboard`, and `/api/*` routes, and blocks mutation requests without the `X-Requested-With: XMLHttpRequest` CSRF protection header.
- **Data Access:** No client-side manipulation of company ID or roles is trusted. The server derives company membership from Firestore subcollections.

---

## 4. Gaps to Address for W3 (Company Portal)

1. **Design System & Styling:** Setup Tailwind CSS with the specified healthcare palette (`#16865B` Market Green, `#116B49` Dark Green, `#2563EB` Medical Blue, `#F4F7F5` Background, `#172321` Charcoal).
2. **Company Layout:** Responsive sidebar, top navigation bar, company switcher/indicator, user profile, and breadcrumbs.
3. **Portal Routes & Views:**
   - Company Dashboard (`/company/dashboard`) with live statistics.
   - Medicine Catalogue & Submissions (`/company/medicines`, `/company/medicines/new`).
   - Price Management & Proposals (`/company/prices`, `/company/prices/new`).
   - Batch Tracking & New Batch Wizard (`/company/batches`, `/company/batches/new`).
   - Safety & Recalls (`/company/safety`, `/company/safety/recalls/new`).
   - Centralized Submission Tracker (`/company/submissions`).
   - Team & Role Permissions (`/company/team`).
   - Company Profile & Settings (`/company/profile`, `/company/settings`).
4. **Company-Scoped Data Fetching & APIs:** Provide secure server actions or API endpoints to fetch data strictly scoped to the active user's approved company.
5. **Testing Suite:** Extend automated tests to cover portal routing, multi-tenant submission isolation, and company role boundaries.

---

## 5. Recommended Implementation Sequence

1. **Stage 1:** Configure Tailwind CSS with required health-tech theme and document design system (`docs/w3/02-w3-design-system.md`).
2. **Stage 2:** Build reusable UI components (Buttons, Cards, Badges, Tables, Inputs, Modal, Skeletons) and Portal Shell Layout (`web/app/(company)/layout.tsx`).
3. **Stage 3:** Polish Authentication (`/login`, `/register`) and Company Status Gate.
4. **Stage 4:** Implement Company Dashboard with real company metrics.
5. **Stage 5:** Implement Medicine Management & Submission Wizard.
6. **Stage 6:** Implement Price Management & Submission.
7. **Stage 7:** Implement Batch Management & Submission.
8. **Stage 8:** Implement Safety & Recall Request Flow.
9. **Stage 9:** Implement Central Submission Tracker.
10. **Stage 10:** Implement Team & RBAC Management.
11. **Stage 11:** Implement Company Profile & Settings.
12. **Stage 12:** Integration, Security & Mobile Regression Tests.
13. **Stage 13:** Final Acceptance & Documentation.

