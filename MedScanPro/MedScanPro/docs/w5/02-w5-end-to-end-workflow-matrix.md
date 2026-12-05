# W5 End-to-End Integration & Workflow Matrix

**Project:** MedScan Pro  
**Document:** 02-w5-end-to-end-workflow-matrix.md  
**Author:** Senior Full-Stack Architect & QA Lead  
**Status:** FULLY VERIFIED (100% Pass)  

---

## 1. Overview

Milestone W5 integrates the complete multi-tier architecture of MedScan Pro across:
1. **Manufacturer Tier:** Pharmaceutical Company Web Portal (`/company/*`).
2. **Regulatory Tier:** Central Admin Portal (`/admin/*`).
3. **Consumer Tier:** Flutter Mobile Application (`medscan_mobile/`).
4. **Data & Security Tier:** Cloud Firestore, Firebase Storage, and Server-Side Admin SDK.

---

## 2. End-to-End Workflow Matrix

| Workflow ID | Workflow Name | Participating Components | Trigger / Action | Result / Verification | Status |
|---|---|---|---|---|---|
| **E2E-01** | Company Onboarding & Accreditation | Company Portal, Admin Portal, `/companies`, `/audit_logs` | Manufacturer registers; Admin inspects DRAP license and approves. | Company status changes `pending` -> `approved`. Access to company portal unlocked. Audit log emitted. | **PASS** |
| **E2E-02** | Medicine Staging & Official Catalog Publishing | Company Portal, Admin Portal, `/medicine_submissions`, `/medicines` | Approved company submits medicine formulation; Admin technical review & approval. | Published to `/medicines` master catalog with numeric `referencePrice`. Immediate availability for mobile verification. | **PASS** |
| **E2E-03** | Statutory Price Review & History Tracking | Company Portal, Admin Portal, `/price_submissions`, `/medicines`, `/price_history` | Company submits MRP adjustment proposal; Admin reviews statutory delta & approves. | Updates `medicines.referencePrice` and appends immutable audit record to `/medicines/{id}/price_history`. | **PASS** |
| **E2E-04** | Batch Serialization & Traceability Activation | Company Portal, Admin Portal, `/batch_submissions`, `/batches` | Company submits lot with barcode identifiers and expiry date; Admin approves. | Published to `/batches` with `status: 'active'`. Verifiable by mobile barcode scanners. | **PASS** |
| **E2E-05** | Consumer Medicine Verification & Scanning | Flutter Mobile App (`medscan_mobile/`), `/medicines`, `/batches` | Consumer scans medicine barcode; Mobile verification engine checks reference catalogs. | Returns `MANUFACTURER_SUPPORTED` for active valid lot; `SUSPICIOUS_DETECTED` for recalled/expired; `NO_REFERENCE_FOUND` for unknown. | **PASS** |
| **E2E-06** | Pharmacovigilance Recall & Critical Alerts | Company/Admin Portal, `/recall_requests`, `/batches`, `/alerts` | DRAP or company initiates recall; Admin executes recall. | Target batch status changed to `'recalled'`. Critical public alert created in `/alerts` with `level: 'CRITICAL'` and ISO 8601 timestamp. | **PASS** |

---

## 3. Workflow Sequence Diagrams

### Complete Medicine & Batch Lifecycle to Consumer Scan
```mermaid
sequenceDiagram
    autonumber
    actor Manufacturer as Pharma Manufacturer
    actor Admin as DRAP Administrator
    participant Web as Next.js Web Portal
    participant DB as Cloud Firestore
    actor Consumer as Patient / Consumer (Flutter)

    Manufacturer->>Web: 1. Register Company
    Web->>DB: Write /companies (status: pending)
    Admin->>Web: 2. Review Accreditation
    Web->>DB: Update /companies (status: approved) + /audit_logs

    Manufacturer->>Web: 3. Submit Medicine Formulation
    Web->>DB: Write /medicine_submissions (status: pending)
    Admin->>Web: 4. Review Formulation
    Web->>DB: Publish /medicines (referencePrice: float, verified: true)

    Manufacturer->>Web: 5. Submit Batch Serialization
    Web->>DB: Write /batch_submissions (status: pending)
    Admin->>Web: 6. Verify Lot & Barcode Range
    Web->>DB: Publish /batches (status: 'active')

    Consumer->>DB: 7. Scan Barcode in Mobile App
    DB-->>Consumer: 8. Return Match (MANUFACTURER_SUPPORTED)
```
