# W5 Security Hardening & Vulnerability Assessment Report

**Project:** MedScan Pro  
**Document:** 04-w5-security-hardening-report.md  
**Author:** Senior Application Security Engineer & Firebase Security Architect  
**Status:** HARDENED & AUDITED  

---

## 1. Security Architecture & Zero-Trust Principles

MedScan Pro enforces strict zero-trust boundaries between client tiers (Public Flutter App, Multi-Tenant Company Portal) and the administrative regulatory engine:

1. **Server-Side Trust Authority:**
   - Identity, platform roles (`super_admin`, `admin`, `company_user`), and company memberships are resolved exclusively on the server using the Firebase Admin SDK.
   - Client tokens and claims presented by browsers or mobile apps are never accepted for authoritative state changes.

2. **Session Cookie Security:**
   - Minted via `auth.createSessionCookie(idToken, { expiresIn })`.
   - Stored in browser cookie `__medscan_session`.
   - Security Flags:
     - `HttpOnly: true` (Prevents XSS extraction).
     - `Secure: true` in production (Transmitted strictly over TLS).
     - `SameSite: 'strict'` (Suppressed on all cross-origin requests).
     - `checkRevoked: true` (Immediate termination upon logout or credential revocation).

---

## 2. Hardened CSRF & Origin Defense Mechanism

In addition to SameSite cookie policies, API mutation endpoints (`POST`, `PATCH`, `PUT`, `DELETE`) are protected by a hardened defense-in-depth CSRF validator in `web/lib/auth/middleware-utils.ts`:

```typescript
export function hasCsrfHeader(request: { method: string; headers: { get: (name: string) => string | null } }): boolean {
  const method = request.method.toUpperCase();
  if (!['POST', 'PATCH', 'PUT', 'DELETE'].includes(method)) return true; // Safe verbs

  // 1. Enforce custom header (browsers will not attach custom headers to cross-origin form POSTs)
  const xrw = request.headers.get('X-Requested-With');
  if (xrw !== 'XMLHttpRequest') return false;

  // 2. Validate Origin against Host header when present
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) return false;
    } catch {
      return false;
    }
  }

  return true;
}
```

### Threat Scenarios Evaluated
- **Scenario A (Cross-Origin Form POST):** Attacker submits an HTML form targeting `/api/admin/companies`. **BLOCKED (403)** — Browsers cannot send `X-Requested-With` on simple form submits.
- **Scenario B (Cross-Origin Fetch with Spoofed Origin):** Attacker hosts malicious script on `attacker-pharma.com`. Even if CORS headers are misconfigured, `origin` (`attacker-pharma.com`) mismatches `host` (`medscanpro.gov.pk`). **BLOCKED (403)**.
- **Scenario C (Legitimate Same-Origin Fetch):** Front-end submits request with `X-Requested-With: XMLHttpRequest` and matching Origin. **ACCEPTED (200)**.

---

## 3. Privilege Escalation & Invariant Protection

| Defense Layer | Guardrail | Implementation |
|---|---|---|
| **Super Admin Immunity** | The final active Super Administrator cannot be revoked or deleted. | Verified in `test/w5_security_and_resilience.test.mjs`. |
| **Admin Promotion Lockdown** | Standard platform administrators cannot grant the `super_admin` role. | Enforced in platform role mutation logic. |
| **Cross-Company Isolation** | Personnel from Company A cannot read, submit, or modify records belonging to Company B. | Enforced by Firestore Security Rules and server session tenant scoping. |
| **Double Decision Guard** | Submissions cannot be approved twice or mutated after a terminal decision (`approved` / `rejected`). | Idempotency guard (`before.status === 'pending'`) in all review services. |
| **WORM Audit Preservation** | Audit logs can never be written or altered by client browsers or mobile devices. | Root `firestore.rules` categorically specifies `allow write: if false;` for `/audit_logs`. |
