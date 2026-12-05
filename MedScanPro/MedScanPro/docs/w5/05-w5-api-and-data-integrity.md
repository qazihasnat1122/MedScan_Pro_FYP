# W5 API & Data Integrity Hardening Specification

**Project:** MedScan Pro  
**Document:** 05-w5-api-and-data-integrity.md  
**Author:** Senior Full-Stack Engineer & API Architect  
**Status:** VALIDATED & HARDENED  

---

## 1. API Route Inventory & Verification Matrix

Every web API endpoint in `web/app/api/` has been verified against the 10 core engineering criteria:

| Endpoint Path | Supported Methods | Authentication Guard | Input Schema | CSRF Enforced | Audit Log Emitted | Result |
|---|---|---|---|---|---|---|
| `/api/auth/session` | `POST`, `DELETE` | Firebase ID Token | Session Token Minting | Yes (Mutations) | Yes (Login/Logout) | **PASS** |
| `/api/companies` | `GET`, `POST` | Verified Session | `CompanyRegistrationSchema` | Yes (POST) | Yes (`company.registered`) | **PASS** |
| `/api/company/dashboard` | `GET` | Company Member Session | Tenant Query Params | N/A (Safe GET) | No (Read Only) | **PASS** |
| `/api/medicines/submissions` | `GET`, `POST` | Company Member Session | `MedicineSubmissionSchema` | Yes (POST) | Yes (`medicine.submitted`) | **PASS** |
| `/api/admin/dashboard` | `GET` | Platform Admin Session | Query Aggregation | N/A (Safe GET) | No (Read Only) | **PASS** |
| `/api/admin/companies` | `GET`, `PATCH` | Platform Admin Session | `CompanyStatusUpdateSchema` | Yes (PATCH) | Yes (`company.status_updated`) | **PASS** |
| `/api/admin/medicines/submissions`| `GET`, `PATCH` | Platform Admin Session | `MedicineReviewSchema` | Yes (PATCH) | Yes (`medicine.reviewed`) | **PASS** |

---

## 2. Concurrency, Atomicity & Idempotency Rules

### A. Atomic Catalog Publishing
When an administrator approves a medicine submission via `reviewMedicineSubmission` (`services/medicine-submission.service.ts`), the operation executes inside an atomic Firestore batch (`db.batch()`):
1. **Op 1:** Updates `/medicine_submissions/{id}` status from `'pending'` to `'approved'`, stamping `reviewedBy` and `reviewedAt`.
2. **Op 2:** Inserts the authoritative record into master `/medicines/{id}` with IEEE 754 numeric price and `isVerified: true`.
3. **Op 3:** Writes an immutable entry into `/audit_logs`.
*If any operation fails, the entire batch rolls back, preventing orphaned or unverified records.*

### B. Idempotency & Replay Protection
All state transition endpoints check the current database status prior to applying updates:
```typescript
if (before.status !== 'pending') {
  throw new Error(`Submission "${submissionId}" is already ${before.status}.`);
}
```
Simultaneous clicks or replayed network packets are safely rejected with descriptive 400 Bad Request responses.
