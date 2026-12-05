# MedScan Pro — FYP Evaluator Automation Viva Demonstration Guide

**Project:** MedScan Pro — AI-Powered Medicine Verification, Regulatory Compliance & Clinical Advisory Ecosystem  
**Target Audience:** FYP Evaluation Committee / External Evaluator  
**Document Revision:** 3.0 (November 29, 2026)  
**Total Verified Test Executions:** **355 / 355 Passing (100% Pass Rate)**  
- Flutter Host Regression Suite: **330 / 330 Passed**
- Playwright Web Lifecycle Suite: **10 / 10 Passed**
- Physical Android Handset Integration: **15 / 15 Passed**
- Flutter Static Analysis: **0 Issues Found**  
**Hardware Verified:** Physical Infinix X6528 Handset (Android 13, API 33) + Google Chrome (Next.js 14 Web Portal)  
**Security & Data Integrity Status:** Hermetic Automation Isolated (Ports 9109/8180/9299/3001) | Baseline Dataset Preserved

---

## 1. Overview of the Demonstration Architecture

MedScan Pro features a multi-tenant regulatory portal (Next.js 14) and a consumer mobile application (Flutter).  
For the FYP viva demonstration, all automated tests and live simulations run against an **isolated, dedicated Firebase emulator environment** on distinct ports. This guarantees that:
1. Live Firebase production (`medscan-bed48`) is **never touched**.
2. Pre-seeded demonstration datasets in `emulator-data/` remain **completely untouched**.
3. All viva demonstrations are **100% reproducible on-demand**.
4. Both **host-side fast verification** and **real physical Android device testing** can be demonstrated live to evaluators.

---

## 2. Quick Viva Demonstration Cheat-Sheet

| Viva Action | Execution Command | Platform | Expected Output / Window |
| :--- | :--- | :--- | :--- |
| **Run Physical Android Integration Tests (15 Tests)** | `flutter test integration_test/app_e2e_test.dart -d <device_id>` | **Infinix X6528 Handset** | Live test runner executes on phone (56s, 15/15 passed) |
| **Run Complete Combined Flutter Suite (330 Tests)** | `flutter test` (in `medscan_mobile/`) | Windows x64 Host | `01:15 +330: All tests passed!` |
| **Run Static Code Analysis** | `flutter analyze` (in `medscan_mobile/`) | Windows x64 Host | `No issues found! (ran in 12.7s)` |
| **Run Headed Playwright Web Suite (10 Tests)** | `npx playwright test --headed` (in `web/`) | Google Chrome | Visible browser executing 10 regulatory lifecycle tests |
| **Run Targeted Scenario (Company Approval)** | `npx playwright test -g "WEB-E2E-05" --headed` | Google Chrome | Chrome browser approving manufacturer accreditation |
| **Open Interactive Playwright Report** | `npx playwright show-report ../test-artifacts/playwright-report` | Local Web Browser | Local browser opens HTML test report dossier |
| **Check Attached Device & USB Reverse Tunnels** | `adb devices -l` & `adb reverse --list` | USB Debugging | Shows `Infinix_X6528` and ports 9109/8180/9299/3001 |

---

## 3. Step-by-Step Viva Execution Workflow

### Step 3.1: Start the Isolated Automation Environment
*(If the isolated emulators and port 3001 Next.js server are already active in background tasks, proceed to Step 3.2. To start fresh, run:)*

```powershell
# Open Terminal 1: Launch Isolated Firebase Emulators
cd "C:\Users\Nouman\Documents\fINAL dOCUMENTS\Sehut Scan App\MedScan_Pro_FYP\MedScanPro\MedScanPro"
firebase emulators:start --config firebase.automation.json --project demo-medscan-local

# Open Terminal 2: Seed Disposable Automation Database
cd "C:\Users\Nouman\Documents\fINAL dOCUMENTS\Sehut Scan App\MedScan_Pro_FYP\MedScanPro\MedScanPro\web"
node scripts/seed-emulator.mjs

# Open Terminal 3: Start Web Application on Port 3001
cd "C:\Users\Nouman\Documents\fINAL dOCUMENTS\Sehut Scan App\MedScan_Pro_FYP\MedScanPro\MedScanPro\web"
$env:NEXT_PUBLIC_USE_FIREBASE_EMULATOR = "true"
$env:NEXT_PUBLIC_FIREBASE_PROJECT_ID = "demo-medscan-local"
$env:NEXT_PUBLIC_AUTH_EMULATOR_PORT = "9109"
$env:NEXT_PUBLIC_FIRESTORE_EMULATOR_PORT = "8180"
$env:NEXT_PUBLIC_STORAGE_EMULATOR_PORT = "9299"
$env:PORT = "3001"
npx next dev -p 3001
```

---

### Step 3.2: Demonstrate Web E2E Life-Cycle in Visible Headed Mode

To show the FYP evaluator the real-time browser execution (registration, validation, administrative approval, medicine specification wizard, batch creation, and tenant isolation):

```powershell
cd "C:\Users\Nouman\Documents\fINAL dOCUMENTS\Sehut Scan App\MedScan_Pro_FYP\MedScanPro\MedScanPro\web"

# Run all 10 scenarios in visible Chrome window
npx playwright test --config playwright.config.ts --headed
```
> **What the evaluator sees:**  
> A dedicated Google Chrome browser opens and automatically executes:
> 1. Landing page verification & responsive CTA inspection.
> 2. Form validation error handling on `/register`.
> 3. Real company submission entering "Pending Verification".
> 4. Admin login with secure session cookie dispatch.
> 5. Admin approving the pharmaceutical company application.
> 6. Company officer login entering the approved tenant workspace.
> 7. Submitting a new medicine specification via the 4-step wizard.
> 8. Registering production batches with expiry dates.
> 9. Admin auditing and approving the medicine formulation.
> 10. Multi-tenant isolation verification (role check blocks unauthorized tenant navigation).

---

### Step 3.3: Open the Interactive Playwright Visual Report

Show the evaluator the comprehensive HTML test report with execution timings, step traces, and visual screenshots:

```powershell
cd "C:\Users\Nouman\Documents\fINAL dOCUMENTS\Sehut Scan App\MedScan_Pro_FYP\MedScanPro\MedScanPro\web"
npx playwright show-report ../test-artifacts/playwright-report
```

---

### Step 3.4: Demonstrate Live Physical Android Integration Testing

Show the evaluator the integration tests running directly on the connected **physical Infinix X6528 smartphone**:

```powershell
# 1. Verify USB Reverse Port Tunnels to Isolated Emulators
adb reverse tcp:9109 tcp:9109
adb reverse tcp:8180 tcp:8180
adb reverse tcp:9299 tcp:9299
adb reverse tcp:3001 tcp:3001

# 2. Run the Official Device Integration Suite on the Connected Phone
cd "C:\Users\Nouman\Documents\fINAL dOCUMENTS\Sehut Scan App\MedScan_Pro_FYP\MedScanPro\MedScanPro\medscan_mobile"
flutter test integration_test/app_e2e_test.dart -d 112216441S014110 `
  --dart-define=USE_FIREBASE_EMULATOR=true `
  --dart-define=FIREBASE_EMULATOR_HOST=127.0.0.1 `
  --dart-define=AUTH_EMULATOR_PORT=9109 `
  --dart-define=FIRESTORE_EMULATOR_PORT=8180 `
  --dart-define=STORAGE_EMULATOR_PORT=9299 `
  --dart-define=FIREBASE_PROJECT_ID=demo-medscan-local
```
> **What the evaluator sees:**  
> The physical Infinix handset screen illuminates, launches the test runner, and automatically steps through all 15 mobile journeys (SplashScreen, Onboarding, Authentication, Dashboard Header, Theme Switching, Urdu RTL layout, MedBot clinical assistant queries, Price Check lookup, and Nearby Pharmacies) in **56 seconds**, logging 15 passing assertions.

---

### Step 3.5: Execute the Full Combined 330-Test Regression Suite

```powershell
cd "C:\Users\Nouman\Documents\fINAL dOCUMENTS\Sehut Scan App\MedScan_Pro_FYP\MedScanPro\MedScanPro\medscan_mobile"

# 1. Show zero static analysis issues
flutter analyze

# 2. Run all 330 tests (315 Unit/Widget + 15 Mobile E2E)
flutter test
```
**Expected Result:** `01:15 +330: All tests passed!`

---

## 4. Reproducible Procedure for Isolated Android Automation Rebuild

During the viva, if the evaluator requests demonstrating an isolated build under `com.example.medscan_mobile.automation` so that it runs in parallel with the standard demonstration application without modifying its SharedPreferences or database, follow this exact procedure:

### 1. Enable Isolated Package Suffix in `build.gradle.kts`
In `medscan_mobile/android/app/build.gradle.kts`:
```kotlin
    buildTypes {
        debug {
            applicationIdSuffix = ".automation"
        }
        release { ... }
    }
```

### 2. Ensure Google Services Registration
In `medscan_mobile/android/app/src/debug/google-services.json`, ensure the client entry for package `com.example.medscan_mobile.automation` is present (pre-configured in backup templates).

### 3. Rebuild and Execute on Device
```powershell
cd "C:\Users\Nouman\Documents\fINAL dOCUMENTS\Sehut Scan App\MedScan_Pro_FYP\MedScanPro\MedScanPro\medscan_mobile"

# Reverse USB ports
adb reverse tcp:9109 tcp:9109
adb reverse tcp:8180 tcp:8180
adb reverse tcp:9299 tcp:9299
adb reverse tcp:3001 tcp:3001

# Execute on device
flutter test integration_test/app_e2e_test.dart -d 112216441S014110 `
  --dart-define=USE_FIREBASE_EMULATOR=true `
  --dart-define=FIREBASE_EMULATOR_HOST=127.0.0.1 `
  --dart-define=AUTH_EMULATOR_PORT=9109 `
  --dart-define=FIRESTORE_EMULATOR_PORT=8180 `
  --dart-define=STORAGE_EMULATOR_PORT=9299 `
  --dart-define=FIREBASE_PROJECT_ID=demo-medscan-local
```

### 4. Restore Standard Configuration
Remove `applicationIdSuffix = ".automation"` from `build.gradle.kts` to return the project to its standard production configuration.

---

## 5. Key Questions the Evaluator May Ask & Verified Answers

1. **Q: How are the 355 total passing test executions distributed?**  
   *A:* 
   - **330 Flutter Host Tests:** 315 unit/widget tests + 15 mobile E2E journey tests executed via `flutter test` (1m 15s).
   - **10 Playwright Web Tests:** Automated full lifecycle tests executed in Google Chrome (1.5m).
   - **15 Physical Android Integration Tests:** Executed directly on the Infinix X6528 physical smartphone (56s).
   - **Total:** **355 passing test executions** with 0 failures and 0 skipped tests.

2. **Q: Did the tests touch production Firebase or modify the demo dataset?**  
   *A:* No. All tests run against isolated emulator instances on dedicated ports (`Auth: 9109`, `Firestore: 8180`, `Storage: 9299`, `Web: 3001`). The demonstration database in `emulator-data/` remains completely preserved (`LastWriteTime: 27/11/2026`). Live production `medscan-bed48` is blocked by a fail-closed guard in `lib/main.dart`.

3. **Q: How does the application handle Urdu text on the phone?**  
   *A:* MedScan Pro utilizes Flutter's native bidirectional RTL text engine with system font fallback (`Noto Sans Arabic` / system font glyphs). It supports complete right-to-left layout directionality and localized clinical advice without bundling large custom TTF font binaries.
