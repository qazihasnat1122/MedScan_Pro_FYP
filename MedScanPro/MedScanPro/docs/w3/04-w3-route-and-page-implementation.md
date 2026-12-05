# W3 Route and Page Implementation Guide

**Project:** MedScan Pro  
**Document:** 04-w3-route-and-page-implementation.md  

---

## 1. Route Map & Page Inventory

| Route Path | Type | Component File | Description & State Handling |
|---|---|---|---|
| `/company/dashboard` | Client / SSR | `app/(company)/company/dashboard/page.tsx` | Overview metrics, quick actions matrix, active stats. |
| `/company/medicines` | Client | `app/(company)/company/medicines/page.tsx` | Filterable table of submitted and approved medicine formulations. |
| `/company/medicines/new` | Client | `app/(company)/company/medicines/new/page.tsx` | 4-step wizard: Basic Identity, Clinical Form, Commercial/Price, Review. |
| `/company/prices` | Client | `app/(company)/company/prices/page.tsx` | Price listing comparing current approved vs proposed reference prices. |
| `/company/prices/new` | Client | `app/(company)/company/prices/new/page.tsx` | Price adjustment proposal form with statutory justification. |
| `/company/batches` | Client | `app/(company)/company/batches/page.tsx` | Batch list with manufacturing/expiry dates and barcode counts. |
| `/company/batches/new` | Client | `app/(company)/company/batches/new/page.tsx` | Batch serialization upload with duplicate checking and date validation. |
| `/company/safety` | Client | `app/(company)/company/safety/page.tsx` | Pharmacovigilance safety recall filings and escalation notices. |
| `/company/safety/recalls/new` | Client | `app/(company)/company/safety/recalls/new/page.tsx` | Formal recall request form for defective manufacturing lots. |
| `/company/submissions` | Client | `app/(company)/company/submissions/page.tsx` | Unified tracking center across Medicine, Price, Batch, and Recall categories. |
| `/company/team` | Client | `app/(company)/company/team/page.tsx` | Roster of authorized personnel, role badges, and invitation modal. |
| `/company/profile` | Client | `app/(company)/company/profile/page.tsx` | Read-only verified corporate accreditation details and DRAP registration. |
| `/company/settings` | Client | `app/(company)/company/settings/page.tsx` | Notification preferences, CSRF enforcement status, and webhook options. |
| `/company/notifications` | Client | `app/(company)/company/notifications/page.tsx` | Chronological activity feed for regulatory reviews and scan spikes. |

---

## 2. API Endpoints

| Endpoint | Method | Route File | Purpose |
|---|---|---|---|
| `/api/company/dashboard` | `GET` | `app/api/company/dashboard/route.ts` | Multi-tenant parallel query returning metrics for the active company. |
| `/api/medicines/submissions` | `POST` | `app/api/medicines/submissions/route.ts` | Staging new medicine formulations for administrative review. |
| `/api/companies` | `POST` | `app/api/companies/route.ts` | Initial company registration endpoint with duplicate detection. |
| `/api/auth/session` | `POST` / `DELETE` | `app/api/auth/session/route.ts` | Session cookie minting and revocation. |
