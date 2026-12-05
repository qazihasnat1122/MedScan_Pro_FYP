# W4 Admin Workflows & Lifecycle State Transitions

**Project:** MedScan Pro  
**Document:** 05-w4-admin-workflows.md  
**Author:** Senior Full-Stack Architect & Security Engineer  

---

## 1. Overview

Administrative workflows in MedScan Pro govern the verification, publication, and lifecycle management of pharmaceutical entities. All lifecycle state transitions are enforced server-side using Firebase Admin SDK and transactions/batches, guaranteeing:
1. Strict permission validation (`admin` or `super_admin`).
2. Immediate publication or status update across collections.
3. Strict preservation of Flutter mobile app database contracts.
4. Tamper-resistant audit logging to `/audit_logs` (WORM).

```mermaid
stateDiagram-v2
    direction TB
    [*] --> CompanyPending : Company Registration
    CompanyPending --> CompanyApproved : Admin Approves
    CompanyPending --> CompanyRejected : Admin Rejects (Reason logged)
    CompanyApproved --> CompanySuspended : Admin Suspends (Violations)
    CompanySuspended --> CompanyApproved : Admin Reinstates

    [*] --> MedicinePending : Company Submits Formula
    MedicinePending --> MedicineApproved : Admin Verifies & Publishes to /medicines
    MedicinePending --> MedicineRejected : Admin Rejects

    [*] --> PricePending : Company Submits Price Change
    PricePending --> PriceApproved : Admin Approves & Syncs /medicines.referencePrice
    PricePending --> PriceRejected : Admin Rejects

    [*] --> BatchPending : Company Submits Batch
    BatchPending --> BatchActive : Admin Verifies & Publishes to /batches (status: active)
    BatchPending --> BatchRejected : Admin Rejects

    BatchActive --> BatchRecalled : Emergency Recall Executed (status: recalled)
    BatchRecalled --> PublicAlert : High-Priority Broadcast to /alerts
```

---

## 2. Company Lifecycle & Accreditation Workflow

### Supported States
- `pending`: Newly submitted registration awaiting DRAP verification.
- `approved`: Formally accredited; company personnel can access Company Portal features.
- `rejected`: Application denied; reasons recorded and visible in audit trail.
- `suspended`: Credentials revoked; access blocked immediately at middleware.

### Service Operation: `updateCompanyStatus` (`services/company.service.ts`)
```typescript
await updateCompanyStatus({
  companyId,
  adminUid,
  adminRole,
  input: { status: 'approved' | 'rejected' | 'suspended', reason?: string }
});
```
- **Validation:** Enforced via `CompanyStatusUpdateSchema` (Zod). Rejection and suspension require an explanatory reason.
- **Audit Logging:** An audit entry is written (`action: 'company.status_updated'`) capturing the previous status, new status, reviewer UID, and timestamp.

---

## 3. Medicine Formulation Approval Workflow

### Supported States
- `pending`: Draft formulation and documentation submitted by manufacturer.
- `approved`: Verified formulation published to the master catalog `/medicines`.
- `rejected`: Returned to manufacturer with specific compliance objections.

### Service Operation: `reviewMedicineSubmission` (`services/medicine-submission.service.ts`)
- **Precondition:** Submission must currently be `pending`.
- **Atomic Operations (Firestore Batch):**
  1. Updates `/medicine_submissions/{id}` status to `approved` or `rejected`, setting `reviewedBy`, `reviewedAt`, and `updatedAt`.
  2. If approved, automatically writes to `/medicines/{id}` with the exact schema expected by the Flutter mobile client:
     - `brandName`: string
     - `genericName`: string
     - `dosageForm`: string
     - `strength`: string
     - `manufacturer`: string
     - `manufacturerId`: string
     - `barcode`: string
     - `referencePrice`: double / number
     - `isVerified`: boolean (`true`)
     - `createdAt`: ISO 8601 string
     - `updatedAt`: ISO 8601 string
- **Mobile Compatibility Invariant:** `referencePrice` is explicitly cast to a valid number to prevent runtime type mismatch in Flutter's `(doc['referencePrice'] as num).toDouble()`.

---

## 4. Statutory Price Adjustment Workflow

### Supported States
- `pending`: Proposed retail price adjustment submitted with rationale.
- `approved`: Reference price updated in master catalog and recorded in history.
- `rejected`: Price hike refused.

### Service Operation: `reviewPriceSubmission` (`services/price-submission.service.ts`)
- **Atomic Operations (Firestore Batch):**
  1. Updates `/price_submissions/{id}` to `approved` or `rejected`.
  2. If approved:
     - Mutates `/medicines/{medicineId}` setting `referencePrice = proposedPrice` and updating `updatedAt`.
     - Appends an immutable record to `/medicines/{medicineId}/price_history/{priceHistoryId}` recording `effectiveDate`, `previousPrice`, `newPrice`, `approvedBy`, and `submissionId`.
- **Audit Logging:** Action `price.reviewed` emitted to `/audit_logs`.

---

## 5. Batch Verification & Traceability Workflow

### Supported States
- `pending`: Manufactured lot submitted with packaging date, expiration date, and serial range.
- `approved`: Batch verified and published to `/batches`.
- `rejected`: Batch serialization invalid or documentation incomplete.

### Service Operation: `reviewBatchSubmission` (`services/batch-submission.service.ts`)
- **Atomic Operations (Firestore Batch):**
  1. Updates `/batch_submissions/{id}` to `approved` or `rejected`.
  2. If approved, writes to `/batches/{id}`:
     - `batchNumber`: string
     - `medicineId`: string
     - `companyId`: string
     - `expiryDate`: ISO 8601 string
     - `manufacturingDate`: ISO 8601 string
     - `status`: `'active'` (Mobile contract strictly requires lowercase `'active'`)
     - `verifiedCount`: `0`
     - `createdAt`: ISO 8601 string
- **Audit Logging:** Emits `batch.reviewed` to `/audit_logs`.

---

## 6. Emergency Recall & Public Safety Workflow

### Supported States
- `pending`: Urgent recall request submitted by company or flagged by DRAP.
- `executed`: Recall enforced immediately across all digital endpoints.
- `rejected`: Request deemed invalid or resolved through other corrective actions.

### Service Operation: `executeRecall` (`services/alert-recall.service.ts`)
- **Execution Operations:**
  1. Updates `/recall_requests/{id}` to `executed`.
  2. Atomically updates target `/batches/{batchNumber}`:
     - `status = 'recalled'` (Mobile app scanning detects this and flags warning to patient).
     - `recalledAt`: ISO 8601 string.
     - `recallReason`: string.
  3. Automatically generates a high-urgency public alert in `/alerts`:
     - `title`: `"[RECALL] {medicineName} - Batch {batchNumber}"`
     - `message`: Detailed recall justification and instructions for pharmacies/consumers.
     - `level`: `'CRITICAL'` (Mobile Flutter app listens for `'CRITICAL' | 'WARNING' | 'INFO'`).
     - `scope`: `'public'`
     - `targetBatch`: `batchNumber`
     - `targetMedicine`: `medicineId`
     - `createdAt`: ISO 8601 string
- **Audit Logging:** Emits `recall.executed` and `alert.created` to `/audit_logs`.
