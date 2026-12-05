# W6 Firebase Infrastructure & Security Rules Verification

**Project:** MedScan Pro  
**Document:** 03-w6-firebase-infrastructure-verification.md  
**Author:** Firebase Security Specialist & Cloud Architect  
**Status:** AUDITED & VALIDATED  

---

## 1. Firebase Infrastructure Components

| Infrastructure Asset | File Path | Architectural Scope | Deployment Target |
|---|---|---|---|
| **Firestore Security Rules** | `firestore.rules` | Client-side database access controls | Staging / Prod Firestore |
| **Storage Security Rules** | `storage.rules` | Document and image attachment access | Staging / Prod Cloud Storage |
| **Composite Indexes** | `firestore.indexes.json` | Review queue query sorting and pagination | Staging / Prod Firestore |
| **Firebase Project Config** | `.firebaserc` | Mapping to Firebase project IDs | Firebase CLI deploy commands |

---

## 2. Security Rules Analysis & Crucial Distinction

### A. The Admin SDK Trust Boundary
> [!IMPORTANT]
> **Firebase Admin SDK categorically bypasses Firestore and Storage Security Rules.**  
> Therefore, client-facing Security Rules protect against unauthorized direct SDK access (e.g. malicious mobile clients or browser console tampering). They do **NOT** protect against coding errors inside server-side Next.js services.

To guarantee zero-trust security:
1. **Direct Client Access (Rules Enforced):**
   - Public read allowed on `/medicines` and `/batches` (required for mobile consumer verification).
   - `/audit_logs`: Client writes categorically denied (`allow write: if false;`).
   - Private company submissions (`/medicine_submissions`, `/batch_submissions`): Read allowed only to verified company members.
2. **Server-Side Admin Services (Code Enforced):**
   - Services (`company.service.ts`, `medicine-submission.service.ts`, etc.) verify the caller's server session and permissions before executing queries or mutations.
   - Tenant scoping (`where('companyId', '==', session.companyId)`) is explicitly applied in server service functions.

---

## 3. Storage Rules Verification (`storage.rules`)

- **Regulatory Attachments (`/companies/{companyId}/documents/{docId}`):**
  - Read: Allowed to assigned company members and platform administrators.
  - Write: Allowed only to company administrators; maximum file size limited to 15MB; MIME types restricted to PDF, PNG, and JPEG.
- **Medicine Images & Packaging Photos:**
  - Read: Public read allowed for verified medicine reference images.
  - Write: Restricted to authenticated company personnel.

---

## 4. Composite Indexes (`firestore.indexes.json`)

The following composite indexes are defined to ensure sub-100ms response times on administrative review queues:
1. `medicine_submissions`: `status ASC, createdAt DESC`
2. `batch_submissions`: `status ASC, createdAt DESC`
3. `price_submissions`: `status ASC, createdAt DESC`
4. `recall_requests`: `status ASC, createdAt DESC`
5. `audit_logs`: `action ASC, timestamp DESC`
