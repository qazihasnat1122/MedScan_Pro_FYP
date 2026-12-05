# W6 Security & Performance Engineering Report

**Project:** MedScan Pro  
**Document:** 10-w6-security-and-performance-report.md  
**Author:** Application Security Lead & Performance Engineer  
**Status:** HARDENED & VERIFIED  

---

## 1. Security Architecture & Threat Analysis

### A. Authentication & Session Hygiene
- **Storage:** Stored in HttpOnly cookie `__medscan_session`.
- **Cryptographic Verification:** Every server-side request calls `verifySession()` which verifies the cookie signature against the Firebase Admin Auth certificate with `checkRevoked: true`.
- **Revocation:** Calling `/api/auth/session` (DELETE) invalidates refresh tokens on the Firebase server via `auth.revokeRefreshTokens(uid)` and deletes the cookie.

### B. Defense-in-Depth CSRF & Reverse Proxy Hardening
The CSRF verification function in `web/lib/auth/middleware-utils.ts` has been upgraded to support reverse proxies and origin whitelists:
```typescript
// 1. Enforce custom header (browsers block cross-origin form POSTs with custom headers)
if (request.headers.get('X-Requested-With') !== 'XMLHttpRequest') return false;

// 2. Validate Origin against Host, X-Forwarded-Host, or ALLOWED_ORIGINS whitelist
const origin = request.headers.get('origin');
const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
```

### C. Security Response Headers
Configured in `web/next.config.js`:
- `X-Content-Type-Options: nosniff` (Prevents MIME sniffing attacks).
- `X-Frame-Options: DENY` (Mitigates clickjacking).
- `Referrer-Policy: strict-origin-when-cross-origin` (Protects query params from leaking to external domains).
- `Permissions-Policy: camera=(), microphone=(), geolocation=()` (Disables unnecessary browser features on the web portal).
- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` (Enforces HTTPS).

---

## 2. Performance & Query Bound Analysis

### A. Bundle Metrics (Next.js 14 App Router)
- **Shared JavaScript Baseline:** 87.1 kB across all routes.
- **Route JS Payloads:**
  - Landing / Auth: ~87.3 kB – 87.8 kB
  - Admin Queues & Dashboard: ~88.4 kB – 96.8 kB
  - Company Portal: ~88.3 kB – 97.4 kB
- **Standalone Tracing:** Enabled via `output: 'standalone'`.

### B. Firestore Query Bounds & Pagination
- All list endpoints (`listCompanies`, `listMedicineSubmissions`, `listBatchSubmissions`, `listAuditLogs`) enforce `.limit(50)` to protect against unbounded document reads and memory exhaustion.
- Supported by composite indexes in `firestore.indexes.json`.
