# W5 Production Readiness & Deployment Checklist

**Project:** MedScan Pro  
**Document:** 08-w5-production-readiness-checklist.md  
**Author:** Release Engineer & DevSecOps Specialist  
**Status:** AUDITED & PREPARED (No live production deployments executed)  

---

## 1. Environment Variables Specification

The following environment variables are required for staging and production environments.  
*(Note: Per security guidelines, this checklist contains variable names and architectural purposes only. Never store or commit actual credentials.)*

### A. Server-Only Secrets (Server Environment Only)
| Variable Name | Architectural Purpose | Scope / Visibility |
|---|---|---|
| `FIREBASE_PROJECT_ID` | Google Cloud project identifier for Firestore & Auth | Server runtime |
| `FIREBASE_CLIENT_EMAIL` | Service account email address for Firebase Admin SDK | Server runtime |
| `FIREBASE_PRIVATE_KEY` | RSA private key for server-side token minting & WORM writes | Server runtime |
| `FIREBASE_SERVICE_ACCOUNT_KEY` | Optional: Alternative base64 or JSON string of service account | Server runtime |
| `SESSION_SECRET` | Secret seed used for internal session hashing | Server runtime |

### B. Client-Accessible Variables (`NEXT_PUBLIC_*`)
| Variable Name | Architectural Purpose | Scope / Visibility |
|---|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase Web Client API key for client-side Auth SDK | Browser / Client |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Authorized Firebase Auth redirect domain | Browser / Client |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Client project identifier | Browser / Client |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Default Cloud Storage bucket for document attachments | Browser / Client |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Cloud Messaging project sender identifier | Browser / Client |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Web application client identifier | Browser / Client |

---

## 2. Security & Infrastructure Checklist

- [x] **Strict TypeScript Compilation:** `tsc --noEmit` exits with code 0 (zero errors).
- [x] **Next.js Production Build:** `next build` compiles and generates 38 routes cleanly.
- [x] **Automated Regression Suite:** 49 automated tests passing across 6 test suites.
- [x] **Zero Mobile Code Modification:** `git status --porcelain medscan_mobile/` is clean (0 changes).
- [x] **Mobile Database Contracts Preserved:** Numeric price, batch status, and alert level strings validated.
- [x] **Server-Side Trust Boundary:** All mutations gated by Firebase Admin SDK and HttpOnly cookies.
- [x] **CSRF Hardening:** `X-Requested-With` and Origin/Host validation active on all API mutations.
- [x] **Audit Trail Lockdown:** Client writes to `/audit_logs` categorically denied in `firestore.rules`.
- [x] **Read-Only Data Compatibility Tool:** `scripts/validate-data-compatibility.mjs` available for safe audits.
- [ ] **Live Production Infrastructure Deployment:** Intentionally unexecuted pending formal authorization.
