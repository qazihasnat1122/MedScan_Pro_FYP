# W3 Company Portal Architecture

**Project:** MedScan Pro  
**Document:** 03-w3-company-portal-architecture.md  
**Architecture Pattern:** Multi-Tenant Next.js 14 App Router + Server Actions & REST API Layer + Firebase Admin & Firestore RBAC

---

## 1. Architectural Overview

The MedScan Pro Pharmaceutical Company Portal provides registered pharmaceutical manufacturers with access to manage medicine catalog submissions, production batch tracking, price change proposals, and safety recall filings.

The portal enforces strict multi-tenant isolation, ensuring that one company cannot view, alter, or submit data on behalf of another organization.

```
[ Pharmaceutical Company User ]
             │
             ▼
[ Next.js 14 Web Portal (web/) ]
             │
             ├──► App Router Routes (/company/*)
             ├──► Route Guards & CSRF Protection (middleware.ts)
             ├──► HttpOnly Session Cookies (lib/auth/session.ts)
             │
             ▼
[ Server-Side Business Services (web/services/) ]
             │
             ├──► company.service.ts
             ├──► membership.service.ts
             ├──► medicine-submission.service.ts
             ├──► price-submission.service.ts
             ├──► batch-submission.service.ts
             ├──► alert-recall.service.ts
             └──► audit.service.ts
             │
             ▼
[ Firebase Cloud Services ]
             ├──► Cloud Firestore (Enforced via firestore.rules)
             └──► Firebase Storage (Enforced via storage.rules)
```

---

## 2. Multi-Tenant Role-Based Access Control (RBAC)

Each user belonging to a company has a distinct `CompanyRole`:

| Company Role | Capabilities | Restrictions |
|---|---|---|
| `company_owner` | Full organizational control; invite & manage members; submit all records | Cannot self-approve catalog publications; cannot access platform admin |
| `company_admin` | Manage team members; submit all records | Cannot access other companies' records |
| `regulatory_officer` | Submit medicine formulations; submit price updates; file safety recalls | Cannot manage company team members |
| `quality_officer` | Register production batches; file batch recall requests | Cannot submit new medicine formulations |
| `viewer` | Read-only access to company records, submissions, and status | Cannot mutate or submit any record |

---

## 3. Staged Verification & Anti-Counterfeit Pipeline

1. **Medicine Staging:** Unapproved medicines are written to `medicine_submissions`. They do NOT appear in the public `/medicines` catalog until reviewed and approved by MedScan Pro administrators.
2. **Batch Serialization:** Batches are submitted to `batch_submissions` with barcodes/QR identifiers. Approved batches populate `/batches` with `status: 'active'`.
3. **Price Proposals:** Price adjustments are submitted to `price_submissions`. Approvals update `medicines.referencePrice` and log to `price_history`.
4. **Safety & Recall Requests:** Filings in `recall_requests` alert administrators. Execution updates `batches.status = 'recalled'` and triggers mobile safety alerts in `/alerts`.
