# W6 Environment Separation & Secrets Management

**Project:** MedScan Pro  
**Document:** 02-w6-environment-and-secrets-management.md  
**Author:** Senior Cloud Security Engineer & DevOps Architect  
**Status:** SPECIFIED & CONFIGURED  

---

## 1. Environment Topology

MedScan Pro enforces strict physical and project-level separation across three environments:

| Environment | Purpose | Firebase Project ID | Domain / Hosting | Database Isolation |
|---|---|---|---|---|
| **Local Development** | Engineering, local tests, and mock verification | `medscan-pro-local` (or emulators) | `localhost:3000` | Local emulators / synthetic test fixtures |
| **Staging / QA** | Pre-release validation, UAT, and smoke testing | `medscan-pro-staging` | `staging.medscanpro.gov.pk` | Independent staging Firestore & Storage buckets |
| **Production** | Live regulatory authority & patient verification | `medscan-pro-prod` | `medscanpro.gov.pk` | Highly restricted, isolated production database |

### Critical Isolation Invariants
- Staging credentials **never** have permissions to read or mutate production Firestore collections.
- Cloud Messaging tokens in staging are restricted to staging device groups; test alerts are never routed to production consumers.
- No single administrative credential provides write access across both environments.

---

## 2. Secrets Management & Access Architecture

### A. Secret Tiering
1. **Tier 1 — High-Risk Server Secrets (Never exposed to browser):**
   - `FIREBASE_PRIVATE_KEY` / `FIREBASE_ADMIN_CREDENTIAL_JSON`: Grants Admin SDK superuser privileges and ability to write to `/audit_logs`.
   - `SESSION_COOKIE_SECRET`: Used to sign and verify session cookies.
   - *Storage Mechanism:* Stored in Google Cloud Secret Manager (for Cloud Run) or encrypted platform secret stores. Mounted at runtime as environment variables.
2. **Tier 2 — Browser-Safe Public Configuration (`NEXT_PUBLIC_*`):**
   - `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, etc.
   - These are public identifiers for the client-side Firebase SDK. They do not grant administrative access and are restricted by Firestore Security Rules.

### B. Startup Validation & Secret Leak Prevention
- In [web/lib/firebase/admin.ts](file:///c:/Users/Nouman/Documents/fINAL%20dOCUMENTS/Sehut%20Scan%20App/MedScan_Pro_FYP/MedScanPro/MedScanPro/web/lib/firebase/admin.ts), server-side modules immediately throw an explicit error if required administrative credentials are missing, preventing silent fallbacks.
- Webpack and Next.js client bundlers exclude `firebase-admin` via `serverComponentsExternalPackages: ['firebase-admin']`, preventing private keys from entering client-side JS bundles.
