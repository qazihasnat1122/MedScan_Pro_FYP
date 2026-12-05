# W4 Security, Authorization & RBAC Specification

**Project:** MedScan Pro  
**Document:** 07-w4-security-and-rbac.md  
**Author:** Senior Application Security Engineer & Firebase Specialist  

---

## 1. Security Architecture & Threat Model

The Central Admin Portal exercises the highest level of regulatory authority over the MedScan Pro platform. The security architecture adheres to zero-trust principles:

1. **Server-Side Trust Boundary:**
   - Client-reported identity, roles, or claims are never trusted.
   - All authorization checks occur on the server via verified HttpOnly session cookies.
   - Administrative mutations are executed via the server-only Firebase Admin SDK.

2. **Strict Multi-Tenant Separation:**
   - Company users cannot view or mutate administrative review queues or platform configurations.
   - Platform administrators can view cross-tenant records strictly for statutory review and audit.

---

## 2. Platform Role-Based Access Control (RBAC)

Platform roles are distinguished from tenant roles:

| Platform Role | Permissions | Scope & Guardrails |
|---|---|---|
| `super_admin` | Global administrative control; modify system settings; manage admin accounts; execute emergency recalls; review all queues. | Protected against revocation of the final surviving active super administrator. |
| `admin` | Regulatory review and approvals (companies, medicines, prices, batches); view reports and audit logs. | Cannot create or promote accounts to `super_admin`. Cannot alter platform security policies. |
| `company_user` | Scoped strictly to assigned company (`/company/*`). | **BLOCKED** from all `/admin/*` routes and `/api/admin/*` endpoints. |
| `consumer` | Public read access to verified medicines, public safety alerts. | **BLOCKED** from all administrative and company capabilities. |

---

## 3. Defense-in-Depth Mechanisms

### A. Next.js Middleware Protection (`middleware.ts`)
- Intercepts all incoming requests matching `/admin/:path*` and `/api/admin/:path*`.
- Verifies the cryptographic signature of the session cookie (`__session`).
- Inspects the decoded session claims for `platformRole === 'admin' || platformRole === 'super_admin'`.
- Unauthenticated requests are redirected to `/login?redirect=/admin`.
- Unauthorized requests (e.g., standard company users) receive `403 Forbidden` or redirect to `/company`.

### B. Mutation CSRF Protection
- All administrative state-changing requests (`POST`, `PATCH`, `DELETE`) require a valid custom anti-forgery header (`X-Requested-With: XMLHttpRequest` or equivalent CSRF token).
- Browsers prevent cross-origin scripts from forging non-simple headers without CORS preflight clearance.
- Authentication cookies are marked `HttpOnly; Secure; SameSite=Lax`.

### C. Tamper-Resistant Audit Logging (WORM)
- Every administrative state change (`company.status_updated`, `medicine.reviewed`, `price.reviewed`, `batch.reviewed`, `recall.executed`, `alert.created`) appends an immutable entry to `/audit_logs`.
- Firestore security rules deny all client-side writes, updates, and deletes to the `/audit_logs` collection.
- Logs can only be written via the Server Admin SDK.

---

## 4. Firestore Security Rules Alignment

The root `firestore.rules` enforces the administrative boundary at the database level:
- Documents under `/companies`, `/medicines`, `/batches`, and `/alerts` can only be created or modified by users having verified admin claims or via the Admin SDK.
- The `/audit_logs` collection is completely locked down against client writes:
  ```javascript
  match /audit_logs/{logId} {
    allow read: if isPlatformAdmin();
    allow write: if false; // Server-only via Firebase Admin SDK
  }
  ```
