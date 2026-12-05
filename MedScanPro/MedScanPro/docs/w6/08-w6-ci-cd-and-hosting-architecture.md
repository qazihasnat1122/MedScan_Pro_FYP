# W6 CI/CD Pipeline & Hosting Architecture Specification

**Project:** MedScan Pro  
**Document:** 08-w6-ci-cd-and-hosting-architecture.md  
**Author:** Principal Cloud Architect & Release Manager  
**Status:** SPECIFIED & CONFIGURED  

---

## 1. Hosting Architecture Selection: Google Cloud Run

After evaluating Firebase App Hosting, Vercel, and Google Cloud Run, **Google Cloud Run** is selected as the recommended deployment platform for the Next.js web application.

### Technical Justification
1. **Full Next.js 14 App Router & Standalone Server Support:**
   - Next.js is configured with `output: 'standalone'` in [web/next.config.js](file:///c:/Users/Nouman/Documents/fINAL%20dOCUMENTS/Sehut%20Scan%20App/MedScan_Pro_FYP/MedScanPro/MedScanPro/web/next.config.js).
   - Bundles all Node.js dependencies, server components, and API routes into a lean, self-contained `server.js`.
2. **Native Firebase Admin SDK & Secret Manager Federation:**
   - Cloud Run runs inside the Google Cloud ecosystem, allowing the Firebase Admin SDK to authenticate natively via Workload Identity / IAM Service Accounts without exposing static JSON keys.
3. **Enterprise Security & Data Residency:**
   - Multi-tenant healthcare regulations in Pakistan and GCC require predictable data residency and private VPC egress. Cloud Run allows specifying exact compute regions (e.g., `me-central1` or `europe-west1`).
4. **Cost Optimization & Autoscaling:**
   - Autoscales down to 0 instances during idle hours (reducing FYP / development cost to zero), while instantly scaling up to 100+ concurrent instances during emergency drug recall events.

---

## 2. Multi-Stage Container Architecture

The container build defined in [web/Dockerfile](file:///c:/Users/Nouman/Documents/fINAL%20dOCUMENTS/Sehut%20Scan%20App/MedScan_Pro_FYP/MedScanPro/MedScanPro/web/Dockerfile) utilizes a three-stage build pipeline:

```
[ Stage 1: deps ]
Node 20 Alpine -> Install production dependencies via npm frozen lockfile.
       │
       ▼
[ Stage 2: builder ]
Copy source -> Compile Next.js with output: 'standalone' -> Output: /app/.next/standalone.
       │
       ▼
[ Stage 3: runner ]
Clean Node 20 Alpine -> Create non-root system user (nextjs:nodejs, UID 1001)
  -> Copy /app/.next/standalone & /app/public -> Expose Port 3000 -> HEALTHCHECK probe.
```

### Security Properties
- **Non-Root Execution:** Container runs strictly as `USER nextjs` (UID 1001).
- **Minimal Attack Surface:** Build tools, source files, devDependencies, and git history are completely excluded from the final image.
- **Embedded Health Probe:** Built-in `HEALTHCHECK` periodically verifies `http://localhost:3000/api/health`.

---

## 3. Continuous Integration Pipeline (`.github/workflows/web_ci.yml`)

The repository includes release automation covering both web and mobile:

1. **Web Continuous Integration (`.github/workflows/web_ci.yml`):**
   - **Trigger:** Push to `main`, `master`, `staging`, `release/**`, Pull Requests, and manual dispatch.
   - **Job 1 (validate_and_test):**
     1. Node 20 environment initialization.
     2. Dependency caching and installation.
     3. TypeScript strict validation (`npm run type-check`).
     4. Automated regression suite (49 tests covering validation, contracts, W3, W4, and W5).
     5. Read-only mobile data compatibility audit (`npm run audit:data`).
     6. Next.js production build (`npm run build`).
   - **Job 2 (docker_validation):**
     - Executes Buildx container image build to guarantee Dockerfile integrity without publishing.
2. **Mobile Packaging Pipeline (`.github/workflows/build_ios.yml`):**
   - Flutter 3.29.0 iOS packaging and unsigned IPA artifact generation.
