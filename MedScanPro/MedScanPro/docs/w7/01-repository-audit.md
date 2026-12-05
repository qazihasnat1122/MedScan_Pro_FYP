# W7-01: Repository and Infrastructure Audit

**Milestone:** W7 — Full Local Firebase Integration & FYP Demonstration  
**Project:** MedScan Pro  
**Project Identifier:** `demo-medscan-local` (Offline Local Emulators)  
**Live Project (Untouched):** `medscan-bed48`  
**Date:** November 2026  
**Status:** COMPLETE & VERIFIED

---

## 1. Executive Summary

Milestone W7 transitions MedScan Pro from isolated module development into a fully functional, zero-cost, multi-device ecosystem powered by the Firebase Local Emulator Suite.

This audit evaluates the codebase prior to and after W7 integration across three subsystems:
1. **Next.js 14 App Router Web Application (`web/`)**: Host to the Pharmaceutical Company Portal (`/company`) and Central Admin Portal (`/admin`).
2. **Flutter Mobile Application (`medscan_mobile/`)**: Consumer-facing application for 2D barcode verification, batch status checking, and public safety alerts.
3. **Firebase Local Infrastructure**: Authentication, Cloud Firestore, and Cloud Storage emulators with the Emulator UI.

---

## 2. Baseline Verification (W1–W6)

Prior to W7 changes, the codebase was inspected and confirmed to possess:
- **Zero Cloud Deployment State**: The live Firebase project `medscan-bed48` remains entirely pristine and unmodified.
- **49 Pre-existing Tests**: Covering validation schemas, role authorization, mobile contract preservation, company and admin workflows, and security edge cases.
- **Next.js 14 Production Build**: 38 pre-rendered and server-rendered routes with zero TypeScript errors.
- **Flutter Mobile Code**: Functional Flutter 3.47 codebase with ML Kit and Mobile Scanner integrations.

---

## 3. Discovered Integration Impediments & Resolution

During pre-implementation audit, three genuine operational blockers were identified:

1. **Local Port Conflict on Port 8080**:
   - *Finding*: Port 8080 on the host Windows system is occupied by `AgentService` (PID 4580).
   - *Resolution*: Firestore emulator was assigned port `8085` in `firebase.json`, `client.ts`, `.env.local`, and startup scripts, allowing flawless binding without altering host background services.
2. **Batch Recall Mobile Query Bug**:
   - *Finding*: In `medscan_mobile/lib/repositories/medicine_lookup_repository.dart`, `searchBatches` queried `.where('status', isEqualTo: 'active')`. Consequently, batches with `status == 'recalled'` were filtered out at query time, preventing `verification_engine.dart` from detecting the recall notice.
   - *Resolution*: Removed `.where('status', isEqualTo: 'active')` filter in `searchBatches` and relaxed the query timeout from 3s to 8s for local network latency.
3. **Android Cleartext HTTP Traffic**:
   - *Finding*: Modern Android versions block plaintext HTTP connections (e.g. `http://10.0.2.2:8085` or `http://192.168.x.x:8085`).
   - *Resolution*: Enabled `android:usesCleartextTraffic="true"` in `medscan_mobile/android/app/src/main/AndroidManifest.xml`.

---

## 4. Verification Matrix

| Subsystem | Audit Item | Pre-W7 State | Post-W7 Verified State |
| :--- | :--- | :--- | :--- |
| **Emulators** | Auth, Firestore, Storage, UI | Not configured | Fully operational (`demo-medscan-local`) |
| **Web Client** | `connect*Emulator` hooks | Incomplete | Dynamic switch via `.env.local` |
| **Web Admin** | Admin SDK local fallback | Service account dependent | Automatic demo project initialization |
| **Mobile** | Emulator connection switch | Missing | Configured via `--dart-define` |
| **Mobile** | Recall detection | Broken (query filter) | Fixed & independently verified |
| **Tests** | Automated test count | 49 passing | 56 passing (100% pass rate) |
| **Cloud Cost** | Incurred budget | $0.00 | $0.00 (Zero cloud calls) |
