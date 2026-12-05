# W4 Routes and Page Implementation Guide

**Project:** MedScan Pro  
**Document:** 04-w4-routes-and-pages.md  

---

## 1. Complete Route Inventory

| Route Path | Type | Source File | Description |
|---|---|---|---|
| `/admin` | Client / SSR | `app/admin/page.tsx` | Main regulatory overview, review queues, and verification platform health. |
| `/admin/companies` | Client | `app/admin/companies/page.tsx` | Accreditation review, approval, suspension, and reinstatement interface. |
| `/admin/medicines` | Client | `app/admin/medicines/page.tsx` | Staged formulation inspection, technical verification, and catalog indexing. |
| `/admin/prices` | Client | `app/admin/prices/page.tsx` | Statutory price proposal review and reference price history tracking. |
| `/admin/batches` | Client | `app/admin/batches/page.tsx` | Batch lot oversight, serialization verification, and active status control. |
| `/admin/recalls` | Client | `app/admin/recalls/page.tsx` | Urgent recall enforcement and public emergency alert dispatch. |
| `/admin/safety-alerts` | Client | `app/admin/safety-alerts/page.tsx` | Public advisory and emergency alert broadcasting module. |
| `/admin/users` | Client | `app/admin/users/page.tsx` | Multi-tenant user directory, platform role audit, and credential governance. |
| `/admin/audit-logs` | Client | `app/admin/audit-logs/page.tsx` | Immutable WORM audit trail explorer with filterable search. |
| `/admin/reports` | Client | `app/admin/reports/page.tsx` | Statutory review latency, formulation distributions, and scan statistics. |
| `/admin/settings` | Client | `app/admin/settings/page.tsx` | Platform governance, SLA alert thresholds, and Cloud Messaging webhooks. |

---

## 2. Administrative API Routes

| Endpoint | Method | Source File | Capability |
|---|---|---|---|
| `/api/admin/dashboard` | `GET` | `app/api/admin/dashboard/route.ts` | Server-calculated platform metrics and recent audit log events. |
| `/api/admin/companies` | `GET` / `PATCH` | `app/api/admin/companies/route.ts` | Company status transition (`approved`, `suspended`, `rejected`) with audit logging. |
| `/api/admin/medicines/submissions` | `GET` / `PATCH` | `app/api/admin/medicines/submissions/route.ts` | Medicine approval (writes to `/medicines`) or rejection with reason. |
