# W2 Recovery Audit & Gap Analysis Report

**Project:** MedScan Pro (FYP)  
**Firebase Project:** `medscan-bed48`  
**Auditor:** W2 Auditor  
**Date:** 2026-11-12  
**Target Architecture:** Next.js (App Router) + TypeScript + Firebase Client & Admin SDK + Cloud Firestore + Firebase Storage

---

## 1. Executive Summary

A comprehensive read-only audit of the MedScan Pro repository (`c:\Users\Nouman\Documents\fINAL dOCUMENTS\Sehut Scan App\MedScan_Pro_FYP\MedScanPro\MedScanPro`) was conducted to evaluate the state of the **W2 Web Application** (Manufacturer & Regulatory Portal).

### Key Findings:
1. **W2 Directory Absent:** The Next.js web application (`web/`) does not exist. All 14 web application core modules and service layers are currently **MISSING**.
2. **Rules Model Mismatch:** `firestore.rules` uses an obsolete flat role model (`getUserRole() == 'manufacturer'` directly on user documents), bypassing the required **Company Membership** RBAC architecture and multi-tenant scoping. Direct client writes to `/medicines` and `/batches` exist without an approval workflow.
3. **Storage Security Hole:** `storage.rules` allows any authenticated user (`request.auth != null`) to upload files directly into `/packaging` and `/medicines` without company scoping or admin authorization.
4. **Mobile App Preserved:** The mobile Flutter app (`medscan_mobile/`) and legacy web prototype (`medscan_web/`) exist and must not be broken. The mobile contracts for `medicines`, `batches`, `alerts`, and `users` have been captured in this audit to guarantee backward compatibility for the builder.

---

## 2. 20 W2 Deliverable Statuses

| # | Deliverable | Status | Analysis & Evidence |
|---|---|---|---|
| 1 | **Next.js application scaffold** | **MISSING** | No `web/` directory or Next.js App Router configuration found in the repository. |
| 2 | **TypeScript strict configuration** | **MISSING** | No `tsconfig.json` with strict mode enabled exists for the web tier. |
| 3 | **Firebase client initialization** | **MISSING** | No client-side Firebase SDK initialization (Auth, Firestore, Storage) in `web/`. |
| 4 | **Firebase Admin initialization** | **MISSING** | No server-side Firebase Admin SDK initialization with service account credential isolation. |
| 5 | **Authentication and session management** | **MISSING** | No session cookie issuance, verification, or refresh mechanism implemented for web. |
| 6 | **Middleware and route protection** | **MISSING** | No Next.js middleware (`middleware.ts`) to enforce authenticated sessions and RBAC guards. |
| 7 | **Role and permission definitions** | **MISSING** | Existing security model relies on a single string `role` ('consumer', 'manufacturer', 'admin') in `users/{uid}`. No granular company membership permissions. |
| 8 | **Company membership** | **MISSING** | No schema, data access layer, or API for multi-tenant company association (`companies/{companyId}/members/{userId}`). |
| 9 | **Company registration and approval** | **MISSING** | No workflow or admin review mechanism for pharmaceutical company onboarding. |
| 10 | **Medicine submission service** | **MISSING** | No staging/submission workflow (`submissions` collection) before catalog publication. |
| 11 | **Price submission service** | **MISSING** | No price update submission and verification mechanism. |
| 12 | **Batch submission service** | **MISSING** | No manufacturer batch upload and serialization verification pipeline. |
| 13 | **Alert and recall service** | **MISSING** | No admin/regulatory alert publishing service or batch recall broadcasting interface. |
| 14 | **Audit logging** | **MISSING** | No immutable `audit_logs` collection or server-side logging pipeline. |
| 15 | **Firestore rules** | **PARTIAL** | `firestore.rules` exists but relies on obsolete `isManufacturer()` check on `users/{uid}`. Lacks rules for `companies`, `submissions`, and `audit_logs`. Direct write to `/medicines` bypasses submissions. |
| 16 | **Storage rules** | **PARTIAL** | `storage.rules` exists but permits open authenticated writes to `/packaging` and `/medicines`. Lacks company-scoped upload paths (`/companies/{companyId}/...`). |
| 17 | **Firestore indexes** | **PARTIAL** | `firestore.indexes.json` contains 6 mobile query indexes (`userMedications`, `verificationRecords`, `scanEvents`, `reminders`, `alerts`). Completely lacks indexes for company submissions, audit logs, and catalog filtering. |
| 18 | **Validation schemas** | **MISSING** | No Zod/Joi validation schemas for medicine, batch, price, and company submissions. |
| 19 | **Automated tests** | **MISSING** | No unit, integration, or E2E tests for the W2 web application. |
| 20 | **Mobile compatibility** | **PARTIAL** | Mobile models documented from `medscan_mobile/`, but no synchronization or validation layer exists in the web tier. |

---

## 3. Mobile Contract Specifications

To prevent breaking the active Flutter mobile consumer application (`medscan_mobile`), all data written to published collections by the W2 portal must strictly adhere to the following mobile contracts.

### 3.1 Collection: `medicines/{medicineId}`
Mobile consumers query this collection for drug verification, packaging reference, dosage, and price validation.

| Field Name | Type | Mobile Expected Value / Format | Required | Notes |
|---|---|---|---|---|
| `medicineName` | `String` | Full brand name (e.g. "Panadol 500mg") | Yes | Displayed in scan result header |
| `genericName` | `String` | Active pharmaceutical ingredient (e.g. "Paracetamol") | Yes | Clinical lookup |
| `brandName` | `String` | Trade / brand name | Yes | Brand grouping |
| `strength` | `String` | Dosage strength (e.g. "500 mg") | Yes | Patient safety |
| `dosageForm` | `String` | Tablet, Syrup, Capsule, Injection | Yes | Form validation |
| `referencePrice` | `Double` | Price in PKR (e.g. 50.0) | Yes | Displayed as official price ceiling |
| `manufacturerId` | `String` | Identifier of manufacturer/company | Yes | Relates to company |
| `companyName` | `String` | Licensed manufacturer name | Yes | Displayed to consumer |
| `registrationInfo` | `String` | Regulatory DRAP / registration number | Yes | Compliance check |
| `packSize` | `String` | E.g. "10x10 Tablets", "100ml Bottle" | Yes | Packaging verification |
| `indications` | `String` | E.g. "Pain relief, fever reduction" | No | Clinical information |
| `storageCondition` | `String` | E.g. "Store below 30°C in dry place" | No | Patient storage advice |
| `precautions` | `String` | E.g. "Keep out of reach of children" | No | Warnings |
| `description` | `String` | Additional product summary | No | Catalog notes |
| `status` | `String` | `'active'` \| `'discontinued'` | Yes | Must be `'active'` for valid lookup |
| `createdAt` | `String` | ISO 8601 string (`YYYY-MM-DDTHH:mm:ss.sssZ`) | Yes | Mobile parser uses `DateTime.parse()` |
| `updatedAt` | `String` | ISO 8601 string (`YYYY-MM-DDTHH:mm:ss.sssZ`) | Yes | Mobile parser uses `DateTime.parse()` |

### 3.2 Collection: `batches/{batchId}`
Queried by mobile consumers during barcode/DataMatrix scanning to verify serial numbers and expiry dates.

| Field Name | Type | Mobile Expected Value / Format | Required | Notes |
|---|---|---|---|---|
| `batchNumber` | `String` | Manufacturer batch identifier (e.g. "B1234") | Yes | QR / Barcode match key |
| `medicineId` | `String` | Document ID in `medicines` collection | Yes | Links to parent drug entity |
| `manufacturerId` | `String` | Identifier of manufacturer/company | Yes | Traceability |
| `identifiers` | `List<String>` | Array of GS1/serial strings belonging to batch | Yes | Mobile validates scanned code is in list |
| `manufacturingDate`| `String` | ISO 8601 string or date string (`YYYY-MM-DD`) | Yes | Manufacturing audit |
| `expiryDate` | `String` | ISO 8601 string or date string (`YYYY-MM-DD`) | Yes | Expiry check against current date |
| `status` | `String` | `'active'` \| `'recalled'` | Yes | If `'recalled'`, mobile triggers safety alert |
| `createdAt` | `String` | ISO 8601 string | Yes | Audit timestamp |
| `updatedAt` | `String` | ISO 8601 string | Yes | Audit timestamp |

### 3.3 Collection: `alerts/{alertId}`
Broadcasted public safety notices and batch recalls surfaced in the mobile alert feed.

| Field Name | Type | Mobile Expected Value / Format | Required | Notes |
|---|---|---|---|---|
| `title` | `String` | Alert title (e.g. "Urgent Batch Recall") | Yes | Card title |
| `message` | `String` | Full description of risk / reason | Yes | User explanation |
| `level` | `String` | `'INFO'` \| `'WARNING'` \| `'CRITICAL'` | Yes | Mobile UI colors banner by level |
| `status` | `String` | `'active'` \| `'resolved'` | Yes | Filtered by compound index with `createdAt` |
| `createdAt` | `String` | ISO 8601 string / Timestamp | Yes | Sorting order |

### 3.4 Collection: `users/{uid}`
Mobile user profiles (from `user_model.dart`).

| Field Name | Type | Mobile Expected Value / Format | Required | Notes |
|---|---|---|---|---|
| `uid` | `String` | Firebase Auth UID | Yes | Primary key |
| `name` | `String` | Full display name | Yes | Default: `""` |
| `email` | `String` | User email address | Yes | Default: `""` |
| `role` | `String` | `'consumer'` \| `'manufacturer'` \| `'admin'` | Yes | Default: `'consumer'` |
| `status` | `String` | `'active'` \| `'suspended'` | Yes | Default: `'active'` |
| `createdAt` | `String` | ISO 8601 string | Yes | Created timestamp |
| `updatedAt` | `String` | ISO 8601 string | Yes | Updated timestamp |

---

## 4. Security Gap Analysis

### 4.1 Vulnerabilities in `firestore.rules`
1. **Broken Access Control on Catalog (`medicines` & `batches`):**
   - Direct writes are allowed via `isManufacturerOwner(request.resource.data)`.
   - Manufacturers can directly inject or modify public medicines and batches without regulatory review or approval.
   - W2 requires a **Submission Pipeline** (`submissions` collection) where submissions are reviewed and approved before being promoted to `medicines` and `batches` by admin/server functions.
2. **Missing Multi-Tenant RBAC:**
   - Authorization relies on `getUserRole() == 'manufacturer'` from `users/{uid}`.
   - There is no verification of company ownership or active membership in `companies/{companyId}`. Any user flagged as `manufacturer` can claim `manufacturerId: uid`.
3. **Data Leakage in `suspiciousReports`:**
   - Rule allows `read: if isSignedIn()`. Any logged-in consumer can view fraud reports submitted by other users. This must be restricted to `isAdmin()` and the reporting user (`resource.data.userId == request.auth.uid`).
4. **Missing Rules for Portal Collections:**
   - No rules defined for:
     - `/companies/{companyId}`
     - `/companies/{companyId}/members/{userId}`
     - `/submissions/{submissionId}`
     - `/audit_logs/{logId}` (must reject all client writes; server/Admin SDK only).

### 4.2 Vulnerabilities in `storage.rules`
1. **Unrestricted Uploads to Public Assets:**
   - `match /packaging/{allPaths=**}` and `match /medicines/{allPaths=**}` both declare:
     ```javascript
     allow write: if request.auth != null;
     ```
   - Any signed-in mobile consumer can overwrite official medicine packaging photos and drug reference media.
2. **No Company-Scoped Storage Structure:**
   - Lacks tenant-isolated storage buckets such as `/companies/{companyId}/documents/...` or `/companies/{companyId}/submissions/...`.

### 4.3 Missing Web Session Security
1. **No CSRF / Cookie Protection:**
   - No session cookie infrastructure implemented (`__session` cookie with `SameSite=Strict`, `HttpOnly`, `Secure`).
2. **No Rate Limiting:**
   - Web authentication endpoints lack rate limiting or brute force guards.

---

## 5. Firestore Indexes Analysis (`firestore.indexes.json`)

The current `firestore.indexes.json` contains:
```json
{
  "indexes": [
    { "collectionGroup": "userMedications", "fields": [{ "fieldPath": "userId", "order": "ASCENDING" }, { "fieldPath": "createdAt", "order": "DESCENDING" }] },
    { "collectionGroup": "verificationRecords", "fields": [{ "fieldPath": "userId", "order": "ASCENDING" }, { "fieldPath": "verifiedAt", "order": "DESCENDING" }] },
    { "collectionGroup": "scanEvents", "fields": [{ "fieldPath": "userId", "order": "ASCENDING" }, { "fieldPath": "timestamp", "order": "DESCENDING" }] },
    { "collectionGroup": "scanEvents", "fields": [{ "fieldPath": "identifier", "order": "ASCENDING" }, { "fieldPath": "timestamp", "order": "DESCENDING" }] },
    { "collectionGroup": "reminders", "fields": [{ "fieldPath": "userId", "order": "ASCENDING" }, { "fieldPath": "time", "order": "ASCENDING" }] },
    { "collectionGroup": "alerts", "fields": [{ "fieldPath": "status", "order": "ASCENDING" }, { "fieldPath": "createdAt", "order": "DESCENDING" }] }
  ]
}
```

### Missing Indexes Required for W2 Operations:
1. `submissions`:
   - `companyId` ASC, `createdAt` DESC
   - `status` ASC, `submittedAt` DESC
   - `type` ASC, `status` ASC, `submittedAt` DESC
2. `medicines`:
   - `companyId` ASC, `createdAt` DESC
   - `status` ASC, `updatedAt` DESC
3. `batches`:
   - `companyId` ASC, `createdAt` DESC
   - `medicineId` ASC, `status` ASC, `expiryDate` ASC
4. `audit_logs`:
   - `companyId` ASC, `timestamp` DESC
   - `action` ASC, `timestamp` DESC

---

## 6. Priority-Ordered Gap List

1. **P0 - Web Architecture Scaffold (`web/`):**
   - Initialize Next.js 14+ (App Router), TypeScript (`strict: true`), Tailwind CSS, and shadcn/ui components.
2. **P0 - Firebase Client & Admin SDK Setup:**
   - Configure client SDK with environment variables (`NEXT_PUBLIC_FIREBASE_*`).
   - Configure server-side Firebase Admin SDK (`FIREBASE_SERVICE_ACCOUNT_KEY` or environment config).
3. **P0 - Core Authentication, Session & Middleware:**
   - Implement Firebase Auth session cookie generation (`/api/auth/session`), logout, and Next.js `middleware.ts` for route protection.
4. **P0 - Multi-Tenant RBAC & Company Model:**
   - Define company schema, membership schema (`roles`: `owner`, `compliance_officer`, `operator`), and regulatory admin role.
5. **P1 - Firestore & Storage Security Rules Hardening:**
   - Update `firestore.rules` to enforce company membership, submission staging, and strict admin control.
   - Update `storage.rules` to isolate company uploads and prevent unauthorized writes to `/medicines` and `/packaging`.
6. **P1 - Submission Services (Medicines, Batches, Prices):**
   - Create Zod validation schemas matching mobile contract formats.
   - Implement submission staging, review queue, and approval promotion to live catalog.
7. **P1 - Regulatory & Admin Portal:**
   - Approvals dashboard for pending company registrations, medicine submissions, and price revisions.
   - Emergency alert and recall publishing service.
8. **P2 - Audit Logging & Reporting:**
   - Server-enforced append-only audit trail for all regulatory actions.
9. **P2 - Verification & Integration Tests:**
   - Jest / Playwright automated tests for authentication, submission workflow, and security rules.

---

## 7. Dependencies for the Builder

To construct the W2 application without conflicts:
- **Root Path:** Create the Next.js app in `<project-root>/web/`.
- **Do Not Touch:** Keep `medscan_mobile/`, `medscan_web/`, and `functions/` untouched.
- **Contract Adherence:** Maintain string formats (`createdAt`, `updatedAt` as ISO 8601 strings, `referencePrice` as double) to guarantee that any medicine or batch created through W2 is immediately and error-free consumed by `medscan_mobile`.
- **Rules Sync:** Updates to `firestore.rules` and `storage.rules` must be applied in the project root while preserving consumer rules for `userMedications`, `prescriptions`, `reminders`, `emergencyProfiles`, and `verificationRecords`.
