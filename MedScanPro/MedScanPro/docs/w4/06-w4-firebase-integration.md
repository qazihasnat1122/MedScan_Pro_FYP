# W4 Firebase Integration & Database Schema Specification

**Project:** MedScan Pro  
**Document:** 06-w4-firebase-integration.md  
**Author:** Senior Full-Stack Architect & Firebase Security Engineer  

---

## 1. Firebase Admin SDK Architecture

The Central Admin Portal interacts with Cloud Firestore and Firebase Authentication exclusively via the Firebase Admin SDK on the server (`web/lib/firebase/admin.ts`).

### Initialization Pattern
- Standardized singleton initialization using `firebase-admin/app` and `firebase-admin/firestore`.
- Uses service account credentials from environment variables (`FIREBASE_SERVICE_ACCOUNT_KEY` or `GOOGLE_APPLICATION_CREDENTIALS`).
- Graceful mock/fallback mode enabled during build time and local continuous integration to ensure non-blocking builds without active network sockets.

---

## 2. Collections Governed by Central Admin

| Collection Path | Role in W4 | Mobile Contract Dependency | Admin Operations |
|---|---|---|---|
| `/companies` | Manufacturer Accreditation | None directly | List, approve, suspend, reject |
| `/medicine_submissions` | Staged Medicine Formulations | None | List by status, approve, reject |
| `/medicines` | Official Medicine Master Catalog | **CRITICAL (Flutter Scanner)**: `referencePrice` (number/double), `brandName`, `genericName`, `dosageForm`, `strength`, `barcode` | Published automatically upon medicine approval; price updated on price approval |
| `/price_submissions` | Statutory Price Review Requests | None | List by status, review, approve |
| `/medicines/{id}/price_history` | Historical Reference Pricing | None | Appended on price approval |
| `/batch_submissions` | Staged Production Batches | None | List by status, review, approve |
| `/batches` | Verification Batch Registry | **CRITICAL (Flutter Verification)**: `batchNumber`, `medicineId`, `status: 'active' \| 'recalled'`, `expiryDate` | Published on batch approval; status changed to `'recalled'` on recall execution |
| `/recall_requests` | Urgent Recall Requests | None | List, execute, reject |
| `/alerts` | Public Emergency Notices | **CRITICAL (Flutter Notifications)**: `title`, `message`, `level: 'INFO' \| 'WARNING' \| 'CRITICAL'`, `createdAt` | Broadcast public alerts, auto-created upon recall execution |
| `/audit_logs` | Platform-wide WORM Audit Trail | None | Query with filters (`action`, `actorUid`, date range) for compliance reporting |

---

## 3. Firestore Indexes (`firestore.indexes.json`)

The Central Admin Portal utilizes composite queries across several review queues. The following composite indexes are defined:

```json
[
  {
    "collectionGroup": "medicine_submissions",
    "queryScope": "COLLECTION",
    "fields": [
      { "fieldPath": "status", "order": "ASCENDING" },
      { "fieldPath": "createdAt", "order": "DESCENDING" }
    ]
  },
  {
    "collectionGroup": "batch_submissions",
    "queryScope": "COLLECTION",
    "fields": [
      { "fieldPath": "status", "order": "ASCENDING" },
      { "fieldPath": "createdAt", "order": "DESCENDING" }
    ]
  },
  {
    "collectionGroup": "price_submissions",
    "queryScope": "COLLECTION",
    "fields": [
      { "fieldPath": "status", "order": "ASCENDING" },
      { "fieldPath": "createdAt", "order": "DESCENDING" }
    ]
  },
  {
    "collectionGroup": "audit_logs",
    "queryScope": "COLLECTION",
    "fields": [
      { "fieldPath": "action", "order": "ASCENDING" },
      { "fieldPath": "timestamp", "order": "DESCENDING" }
    ]
  }
]
```

---

## 4. Mobile Database Compatibility Guarantees

Preserving Flutter mobile app compatibility is an absolute architectural invariant:

1. **Numeric Price Type:**
   - Flutter parses `referencePrice` using `(doc['referencePrice'] as num).toDouble()`.
   - String or missing numbers would cause runtime Dart cast exceptions.
   - The admin approval workflow guarantees `referencePrice` is stored as an IEEE 754 float/double number.

2. **Batch Verification States:**
   - Flutter checks `batch.status == 'active'`.
   - The admin batch publisher strictly assigns `'active'` (lowercase string).
   - Recalls mutate `batch.status` to `'recalled'`, triggering the app's counterfeit/recall visual alert.

3. **Public Alert Level Constants:**
   - Flutter parses alert level using `doc['level']` expecting uppercase `'INFO'`, `'WARNING'`, or `'CRITICAL'`.
   - All admin alert broadcasts strictly enforce this three-tier enum.
