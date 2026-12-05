# W3 Firebase Integration Report

**Project:** MedScan Pro  
**Document:** 05-w3-firebase-integration.md  

---

## 1. Firebase Admin & Client Architecture

- **Client-Side Initialization (`web/lib/firebase/client.ts`):** Singleton pattern initializing Firebase Auth, Firestore, and Storage. Only uses public configuration (`NEXT_PUBLIC_FIREBASE_*`).
- **Server-Side Initialization (`web/lib/firebase/admin.ts`):** Server-only singleton initializing Firebase Admin Auth, Firestore, and Storage. Credentials loaded strictly via `FIREBASE_ADMIN_CREDENTIAL_JSON` or individual server environment variables.
- **External Package Isolation:** Configured in `web/next.config.js` to ensure `firebase-admin` is never bundled into browser client code.

---

## 2. Firestore Collections & Scoping Rules

| Collection | Client Access Rule | Company Scoping | Mobile Compatibility |
|---|---|---|---|
| `/companies` | Read: members + admin; Create: auth users; Update: admin | Scoped by `members` subcollection | Web-only |
| `/companies/{id}/members` | Read: company members + admin; Write: company owner/admin + platform admin | Multi-tenant subcollection | Web-only |
| `/medicine_submissions` | Read/Write: verified company members + admin | `where('companyId', '==', id)` | Web-only staging |
| `/price_submissions` | Read/Write: verified company members + admin | `where('companyId', '==', id)` | Web-only staging |
| `/batch_submissions` | Read/Write: verified company members + admin | `where('companyId', '==', id)` | Web-only staging |
| `/recall_requests` | Read/Write: verified company members + admin | `where('companyId', '==', id)` | Web-only staging |
| `/medicines` | Read: public; Write: admin only (via approval service) | `manufacturerId` | Preserved (`referencePrice` double) |
| `/batches` | Read: public; Write: admin only (via approval service) | `manufacturerId` | Preserved (`status` active/recalled) |
| `/alerts` | Read: public; Write: admin only | Global broadcast | Preserved (`title`, `message`, `level`) |
| `/audit_logs` | Read: admin only; Write: `false` (Admin SDK only) | Server-logged | Server-only immutable trail |
