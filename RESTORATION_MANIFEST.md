# MedScan Pro FYP — Portability & Restoration Manifest

**Authoritative Branch:** `final-medscan-pro`  
**Repository:** `https://github.com/qazihasnat1122/MedScan_Pro_FYP.git`

> **Security Notice:** This public repository intentionally excludes private API keys (`.env.local`, `functions/.env`), machine-specific Android SDK paths (`local.properties`), local Firebase Emulator auth/data exports (`emulator-data/`, `emulator-state-active/`, `test-artifacts/backups/`), and redundant `.bak`/`.zip` archives. Passphrases and secrets are never stored in version control.

---

## 1. Repository Contents (Public GitHub — `final-medscan-pro`)

- `.github/workflows/` — Root-level GitHub Actions workflows (`web_ci.yml`, `build_ios.yml`) configured with repository-relative working directories.
- `MedScanPro/MedScanPro/medscan_mobile/` — Complete Flutter mobile application, bilingual EN/UR localization, offline clinical knowledge base, ML Kit OCR scanner, emergency QR, reminders, tests, `pubspec.lock`, and Android Gradle wrapper (`gradlew`, `gradlew.bat`, `gradle-wrapper.jar`, `gradle-wrapper.properties`).
- `MedScanPro/MedScanPro/medscan_web/` — Flutter Web administration module and `pubspec.lock`.
- `MedScanPro/MedScanPro/web/` — Next.js 14 public portal, Company Portal, Admin/DRAP Portal, API routes, `package-lock.json`, unit/integration suites, and Playwright E2E suite.
- `MedScanPro/MedScanPro/functions/` — Firebase Cloud Functions v2 (`extractPrescription`, `chatConsultant`), `package-lock.json`, and `functions/.env.example`.
- `MedScanPro/MedScanPro/firestore.rules`, `storage.rules`, `firebase.json`, `.firebaserc` — Firebase security rules and local emulator configuration (`demo-medscan-local` on Auth `9099`, Firestore `8085`, Storage `9199`, UI `4000`).
- `MedScanPro/MedScanPro/scripts/` — PowerShell startup, shutdown, health check, backup/restore, reset, and QR catalog utilities (verified with both space-containing and space-free Windows paths).
- `MedScanPro/MedScanPro/test-artifacts/` & `docs/` — Verified Flutter regression logs, physical-device integration logs, Playwright JSON/HTML reports, screenshots, and QR catalog.

---

## 2. External Encrypted Restoration Package (Private Offline Archive)

Sensitive runtime files unsafe for public GitHub are archived separately in `MedScan_Pro_Private_Restoration_Package/` (`AES-256-GCM` + `PBKDF2-HMAC-SHA256`, 600,000 iterations):

| Archive Component | Target Path Inside `MedScanPro/MedScanPro/` | Purpose |
| :--- | :--- | :--- |
| Immutable 100-Medicine Baseline | `test-artifacts/backups/post_100_med_expansion_20261116/native_emulator_export/` | Clean 100-medicine / 24-batch / 50-identifier / 3-company master baseline |
| Active Session Snapshot | `emulator-data/active_session_export/` | Exact active session state (100 medicines, 24 batches with 3 recalled, 4 companies, 9 Auth users, Storage prescription blob) |
| Legacy Root Seed & Active Mirror | `emulator-data/` and `emulator-state-active/` | Legacy compatibility datasets preserved bit-for-bit |
| Local Web Environment Configs | `web/.env.local`, `web/.env.automation` | Local emulator env vars (`demo-medscan-local`) and private API key |
| Machine SDK Pointer | `medscan_mobile/android/local.properties` | Local Android/Flutter SDK path reference (regenerates automatically on new machines) |

---

## 3. Clean Windows Restoration & Startup Instructions

### Prerequisites
- Git, Python 3.10+ (`cryptography` package for encrypted package restoration)
- Node.js 20+ & npm
- Java JDK 17+ (`JAVA_HOME` configured)
- Firebase CLI (`npm install -g firebase-tools`)
- Flutter SDK `^3.9.0` + Android SDK (API 33+)

### Step 1: Clone the Repository
```powershell
git clone -b final-medscan-pro https://github.com/qazihasnat1122/MedScan_Pro_FYP.git
cd MedScan_Pro_FYP
```

### Step 2: Restore Private Configuration & Exact Local Database (Project Owner Archive)
Run `restore_package.py` and enter the passphrase at the secure interactive prompt (plaintext command-line passphrase arguments are rejected):

```powershell
python "<path-to-archive>\restore_package.py" "<path-to-cloned-MedScan_Pro_FYP>"
```

`restore_package.py` automatically verifies all 33 restored file SHA-256 checksums against `package_checksums.json`. If restoring onto a different machine whose Android SDK path differs, delete `MedScanPro/MedScanPro/medscan_mobile/android/local.properties` so Flutter regenerates it on first build.

*(Collaborator fallback without the private archive: copy `web/.env.example` to `web/.env.local` configured for `demo-medscan-local`, start emulators, and run `npm run seed:emulator` inside `MedScanPro\MedScanPro\web`.)*

### Step 3: Install Dependencies
```powershell
cd MedScanPro\MedScanPro\web
npm ci

cd ..\medscan_mobile
flutter pub get
```

### Step 4: Start Isolated Local Stack
From `MedScanPro\MedScanPro`:
```powershell
.\scripts\start-medscan-launcher.ps1
```
- **Website & Consumer Landing:** `http://localhost:3000`
- **Admin / DRAP Portal:** `http://localhost:3000/admin`
- **Company Portal:** `http://localhost:3000/company/dashboard`
- **Firebase Emulator UI:** `http://localhost:4000`

### Step 5: Run Verification Suites
```powershell
# Flutter static analysis & host regression suite (330 tests)
cd MedScanPro\MedScanPro\medscan_mobile
flutter analyze
flutter test

# Web TypeScript check, contract audit & production build
cd ..\web
npm run type-check
npm run audit:data
npm run build

# Web regression tests (requires running emulators + Next.js on :3000)
npm test

# Web Playwright E2E suite (requires running emulators + Next.js on :3001)
npx playwright test
```
