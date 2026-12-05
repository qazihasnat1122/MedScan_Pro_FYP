# W5 Repository & End-to-End Integration Audit

**Project:** MedScan Pro  
**Milestone:** W5 — End-to-End Integration, Security Hardening, QA & Production Readiness  
**Date:** 2026-11-14  
**Author:** Senior Full-Stack Architect, Firebase Security Engineer & QA Lead  

---

## 1. Executive Summary

This repository audit independently assesses the codebase across `web/`, `medscan_mobile/`, `medscan_web/`, `functions/`, and Firebase configuration following the completion of milestones W1 through W4.

The project is structurally solid:
- `web/`: Next.js 14.2.18 App Router with TypeScript strict mode, Tailwind CSS healthcare design system, 38 fully compilable routes, 4 server-side API namespaces, and 6 core backend services.
- `medscan_mobile/`: Standalone Flutter mobile application with Riverpod state management, ML Kit packaging OCR, barcode scanning, offline verification engine, and Firestore stream listeners.
- **Strict Mobile Protection**: No modifications have been made to `medscan_mobile/`, maintaining 100% preservation of mobile source files.
- **Mobile Contracts**: Data schemas between Next.js published catalogs (`/medicines`, `/batches`, `/alerts`) and Dart data models (`MedicineModel`, `BatchModel`, `AlertModel`) have been verified.

---

## 2. Repository Component Inventory

| Component Directory | Technology Stack | Status | Read/Write Policy | Notes |
|---|---|---|---|---|
| `web/` | Next.js 14 App Router, TypeScript, Tailwind CSS, Firebase Admin SDK | Active / Production-Ready | Read / Write | Houses both Company Portal (`/company/*`) and Central Admin Portal (`/admin/*`). |
| `medscan_mobile/` | Flutter 3.x, Dart 3.x, Riverpod, Cloud Firestore, Local Notifications | Active / Complete | **READ-ONLY** | Protected from modification. Consumes Firestore catalogs. |
| `medscan_web/` | Legacy Flutter Web | Legacy | Preserved / Untouched | Retained for reference. Superseded by `web/`. |
| `functions/` | Node.js Firebase Cloud Functions | Active | Read-Only | Secondary background tasks; web backend uses Admin SDK directly. |
| `firestore.rules` | Firebase Security Rules (Version 2) | Active | Read / Write | Enforces tenant isolation, RBAC, and client write denials. |
| `storage.rules` | Firebase Storage Security Rules | Active | Read / Write | Governs company asset and document uploads. |
| `firestore.indexes.json`| Cloud Firestore Composite Indexes | Active | Read / Write | Indexes for status and timestamp sorting across review queues. |

---

## 3. Detailed Component Audit

### A. Mobile Application (`medscan_mobile/`)
1. **Verification Engine (`lib/services/verification_engine.dart`):**
   - Matches scanned barcode and OCR text against Firestore `/medicines` and `/batches`.
   - Distinguishes 5 verification states: `manufacturerSupported`, `referenceAvailable`, `limitedVerification`, `suspiciousDetected`, and `noReferenceFound`.
2. **Data Models (`lib/models/`):**
   - `medicine_model.dart`: Parses `referencePrice` via `(data['referencePrice'] ?? 0.0).toDouble()`. Requires numeric type.
   - `batch_model.dart`: Parses `status` expecting `'active'`.
   - `alert_model.dart`: Parses `createdAt` via `DateTime.parse(d['createdAt'])`. Requires ISO 8601 string.
3. **Notifications (`lib/services/notification_service.dart`):**
   - In-app safety notices are driven by Firestore stream (`alertsProvider` watching `/alerts`).
   - Local medication reminders are driven by `flutter_local_notifications` with deterministic IDs.
   - FCM dependency exists in `pubspec.yaml`, but background push handlers are not wired to mobile UI.

### B. Next.js Web Application (`web/`)
1. **Authentication & Session (`lib/auth/session.ts`):**
   - Minting and verification of HttpOnly, Secure, SameSite=Strict session cookies using Firebase Admin Auth.
   - `checkRevoked: true` on every server-side session check.
2. **Middleware (`middleware.ts` & `lib/auth/middleware-utils.ts`):**
   - Enforces session presence on protected routes.
   - Requires custom `X-Requested-With: XMLHttpRequest` header on API mutations.
   - *Audit Finding:* CSRF protection can be hardened further by validating `Origin` against request `Host`.
3. **Backend Services (`web/services/`):**
   - `company.service.ts`: Registration, status transitions, and audit logging.
   - `medicine-submission.service.ts`: Staging and official catalog publishing.
   - `price-submission.service.ts`: Statutory price changes and `/price_history` appending.
   - `batch-submission.service.ts`: Batch lot review and `/batches` publishing with `status: 'active'`.
   - `alert-recall.service.ts`: Recall execution, atomic batch status update to `'recalled'`, and critical alert dispatch.
   - `audit.service.ts`: Immutable WORM audit trail to `/audit_logs`.

---

## 4. Prioritized Action Items for W5

1. **Security Hardening (Phase D):**
   - Upgrade CSRF protection in `web/lib/auth/middleware-utils.ts` to inspect `Origin` and `Host` matching.
   - Verify double-approval prevention and state machine idempotency.
2. **Data Compatibility & Verification (Phase F):**
   - Construct a read-only compatibility verification tool (`scripts/validate-data-compatibility.mjs`) to test database records without modifying data.
3. **End-to-End Workflow & Integration Testing (Phase B & J):**
   - Implement `test/w5_e2e_integration.test.mjs` verifying the complete lifecycle from company onboarding to patient verification.
   - Implement `test/w5_security_and_resilience.test.mjs` verifying CSRF origin attacks, double submissions, and RBAC privilege barriers.
4. **Documentation (Deliverables):**
   - Complete documents `02` through `10` under `docs/w5/`.
