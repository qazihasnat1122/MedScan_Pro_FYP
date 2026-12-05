# W4 Admin Architecture Specification

**Project:** MedScan Pro  
**Document:** 02-w4-admin-architecture.md  
**Component:** Central Admin Portal  

---

## 1. Architectural Model

The Central Admin Portal operates within the unified Next.js 14 App Router project (`web/`), sharing the design system, components, and server-side Firebase Admin SDK services with the Company Portal while enforcing a strict platform-level security boundary.

```
[ MedScan Pro Platform Administrator ]
                  │
                  ▼
[ Next.js 14 App Router (/admin/*) ]
                  │
                  ├──► Server Session Guard (isAdmin / isSuperAdmin)
                  ├──► Mutation CSRF Guard (X-Requested-With Header)
                  ├──► Central Admin Shell Layout (web/app/admin/layout.tsx)
                  │
                  ▼
[ Server-Side Service Layer (web/services/) ]
                  │
                  ├──► company.service.ts (Accreditation Reviews)
                  ├──► medicine-submission.service.ts (Catalog Publishing)
                  ├──► price-submission.service.ts (MRP Enforcement & History)
                  ├──► batch-submission.service.ts (Lot Traceability & Activation)
                  ├──► alert-recall.service.ts (Recall Execution & Push Alerts)
                  └──► audit.service.ts (Immutable WORM Audit Trail)
                  │
                  ▼
[ Cloud Firestore & Storage Security Rules ]
                  ├──► firestore.rules (Enforced Admin Access)
                  └──► storage.rules (Admin Upload Quotas & File Isolation)
```

---

## 2. Platform Roles & Authorization Hierarchy

| Role Token | Scope | Capabilities | Restrictions |
|---|---|---|---|
| `super_admin` | Global Platform Governance | All administrative actions, role modifications, recall execution, system configuration | Protected against deletion of final active instance |
| `admin` | Regulatory Operations | Company accreditation review, medicine catalog approvals, price updates, batch verification | Cannot demote or revoke Super Administrators |
| `company_user` | Multi-Tenant Organization | Access strictly limited to `/company/*` routes and owned company documents | **Blocked** from accessing `/admin/*` or `/api/admin/*` |
| `consumer` | Public & Mobile App | Public catalog read, mobile camera verification | **Blocked** from all administrative and company capabilities |

---

## 3. Data Integrity & Mobile Contract Preservation

All administrative determinations that write to public collections (`/medicines`, `/batches`, `/alerts`) strictly preserve the existing mobile contracts:
1. `medicines.referencePrice` remains a floating-point numeric value (`double`).
2. `batches.status` transitions strictly to `'active'` or `'recalled'`.
3. `alerts.title`, `alerts.message`, `alerts.level` (`INFO` | `WARNING` | `CRITICAL`), and `alerts.createdAt` are populated without modification.
4. Mobile application source code (`medscan_mobile/`) is strictly untouched.
