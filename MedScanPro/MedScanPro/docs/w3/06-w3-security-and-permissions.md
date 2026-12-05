# W3 Security and Permissions Specification

**Project:** MedScan Pro  
**Document:** 06-w3-security-and-permissions.md  

---

## 1. Authentication Security

- **Session Cookies:** Handled via Firebase Admin Auth (`createSessionCookie`). Cookie configuration:
  - `HttpOnly: true` (Blocks XSS access to tokens)
  - `SameSite: 'strict'` (Protects against cross-origin attacks)
  - `Secure: true` in production mode
  - `Max-Age: 5 days` (432,000 seconds)
- **CSRF Defense:** Next.js middleware enforces custom header validation (`X-Requested-With: XMLHttpRequest`) for all mutating HTTP verbs (`POST`, `PUT`, `PATCH`, `DELETE`).

---

## 2. Multi-Tenant Authorization Rules

- **No Self-Approval:** A pharmaceutical company cannot change its own status to `approved`. Only MedScan Pro platform administrators can approve organizations.
- **No Direct Catalog Writes:** Staging collections (`medicine_submissions`, `batch_submissions`, `price_submissions`) isolate all write operations. Public catalogs (`/medicines`, `/batches`, `/alerts`) are read-only to clients and can only be mutated through server-side administrative approval workflows.
- **Tenant Isolation:** In all API endpoints and server services, the actor's company membership is resolved from Firestore on the server—never trusting browser-provided company IDs.
- **Immutable Audit Trail:** `audit_logs` has client write disabled in security rules (`allow write: if false`). All state-changing operations trigger server-side audit logs.
