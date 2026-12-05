# W6 Repository & Release Audit

**Project:** MedScan Pro  
**Milestone:** W6 — Deployment Infrastructure, Monitoring, Backup & Recovery, Staging Verification, and Launch Readiness  
**Date:** 2026-11-14  
**Author:** Senior DevOps Engineer, Release Manager & Cloud Infrastructure Architect  

---

## 1. Executive Summary

This release engineering audit assesses the deployment readiness of MedScan Pro across the web application (`web/`), the Flutter mobile client (`medscan_mobile/`), Firebase services, and supporting automation.

The software implementation is functionally complete following W1–W5:
- **`web/`**: Next.js 14.2.18 App Router, TypeScript strict mode, Tailwind CSS healthcare design system, 38 routes compiled, and 49/49 automated regression tests passing.
- **`medscan_mobile/`**: Standalone consumer app strictly maintained in read-only mode with verified Firestore contracts (`medicines.referencePrice` numeric, `batches.status` lowercase active/recalled, `alerts.level` three-tier enum).
- **Core Security**: HttpOnly SameSite=Strict session cookies, Origin/Host-validated CSRF defenses, and WORM audit logging to `/audit_logs`.

### Pre-Deployment Gaps Identified:
1. **CI/CD Pipeline Gap**: The repository contains `.github/workflows/build_ios.yml` for mobile packaging, but lacks an automated continuous integration pipeline for `web/` (typecheck, tests, build).
2. **Containerization Gap**: No Dockerfile or container configuration existed for containerized cloud deployment (e.g. Google Cloud Run).
3. **Healthcheck Endpoint**: Missing a standardized `/api/health` readiness probe for container orchestrators and load balancers.
4. **Environment Separation & Backup Automation**: Need formal staging vs production separation, Firestore backup procedures, and rollback runbooks.

---

## 2. Infrastructure & Hosting Options Assessment

| Platform Option | Architectural Fit for MedScan Pro | Operational Cost | Admin SDK & Secret Support | Verdict |
|---|---|---|---|---|
| **Google Cloud Run (Containerized)** | **Highest**. Full Docker container support; native VPC connectivity to Cloud Firestore; zero cold start penalty with minimum instances; regional data residency in Pakistan / GCC / Europe. | Low to Medium (pay-per-request, autoscaling to zero) | Native Google Secret Manager integration; zero secret leakage. | **RECOMMENDED** |
| **Firebase App Hosting** | High. Native Next.js 14 App Router support backed by Cloud Run under Google Cloud. | Low (integrated Firebase billing) | Seamless Firebase Admin SDK identity federation. | **STRONG ALTERNATIVE** |
| **Vercel** | Moderate. Excellent edge rendering, but requires external egress to Google Cloud Firestore sockets and separate Secret management. | High at enterprise tier | Supported via JSON credential env var. | **VIABLE FALLBACK** |

---

## 3. Strict Safety & Policy Guarantees

1. **Flutter Mobile Source Code Isolation:**
   - Under no circumstances will files in `medscan_mobile/` be mutated.
   - All mobile compatibility checks are non-destructive and read-only.
2. **Production Immunity:**
   - No production deployment, production Firestore writes, DNS records, or live notifications will be executed without explicit authorization.
   - Milestone W6 establishes complete technical readiness, stopping at the production release gate.
