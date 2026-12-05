# MedScan Pro FYP — Portability & Restoration Manifest

**Authoritative Branch:** `final-medscan-pro`  
**Repository:** `https://github.com/qazihasnat1122/MedScan_Pro_FYP.git`

> **Security Notice:** This public repository intentionally excludes private API keys (`.env.local`, `functions/.env`), machine-specific Android SDK paths (`local.properties`), local Firebase Emulator auth/data exports (`emulator-data/`, `emulator-state-active/`, `test-artifacts/backups/`), and redundant `.bak`/`.zip` archives. Passphrases and secrets are never stored in version control.

---

## 1. Repository Contents (Public GitHub — `final-medscan-pro`)

- `MedScanPro/MedScanPro/medscan_mobile/` — Complete Flutter mobile application, bilingual EN/UR localization, offline clinical knowledge base, ML Kit OCR scanner, emergency QR, reminders, tests, and Android/iOS project configuration.
- `MedScanPro/MedScanPro/medscan_web/` — Flutter Web administration module.
- `MedScanPro/MedScanPro/web/` — Next.js 14 public portal, Company Portal, Admin/DRAP Portal, API routes, unit/integration suites, and Playwright E2E suite.
- `MedScanPro/MedScanPro/functions/` — Firebase Cloud Functions v2 (`extractPrescription`, `chatConsultant`) and `functions/.env.example`.
- `MedScanPro/MedScanPro/firestore.rules`, `storage.rules`, `firebase.json`, `.firebaserc` — Firebase security rules and local emulator configuration (`demo-medscan-local` on Auth `9099`, Firestore `8085`, Storage `9199`, UI `4000`).
- `MedScanPro/MedScanPro/scripts/` — PowerShell startup, health check, restore, reset, and QR catalog generation utilities.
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
> **Windows Path Tip:** Clone into a directory path **without spaces** (e.g., `C:\Projects\MedScan_Pro_FYP`) so PowerShell wrapper scripts passing quoted paths to `cmd.exe /c firebase` do not encounter space-splitting issues.

```powershell
git clone -b final-medscan-pro https://github.com/qazihasnat1122/MedScan_Pro_FYP.git C:\Projects\MedScan_Pro_FYP
cd C:\Projects\MedScan_Pro_FYP
```

### Step 2: Restore Private Configuration & Exact Local Database (Optional — Private Owner Archive)
If you hold the encrypted `MedScan_Pro_Private_Restoration_Package`:

```powershell
python restore_package.py C:\Projects\MedScan_Pro_FYP
```

Verify checksums against `package_checksums.json`, then delete or omit `medscan_mobile/android/local.properties` if your Android SDK is installed in a different folder so Flutter regenerates it on first build.

*(Collaborator fallback without the private archive: copy `web/.env.example` to `web/.env.local` configured for `demo-medscan-local`, start emulators, and run `npm run seed:emulator` inside `MedScanPro\MedScanPro\web`.)*

### Step 3: Install Dependencies
```powershell
cd C:\Projects\MedScan_Pro_FYP\MedScanPro\MedScanPro\web
npm ci

cd ..\medscan_mobile
flutter pub get
```

### Step 4: Start Isolated Local Stack
From `C:\Projects\MedScan_Pro_FYP\MedScanPro\MedScanPro`:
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
cd C:\Projects\MedScan_Pro_FYP\MedScanPro\MedScanPro\medscan_mobile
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

---

## 4. Known Portability Notes (Reported Without Code Modification)

1. **`cmd.exe` path quoting in PowerShell launchers:** `scripts/start-medscan-local.ps1` and `scripts/start-medscan-launcher.ps1` pass `"$activeStateDir"` inside a `cmd.exe /c firebase ...` string. If the repository lives in a directory containing spaces (e.g., `Sehut Scan App`), `firebase emulators:start` may fail with `Too many arguments`. Using a space-free clone path (e.g., `C:\Projects\MedScan_Pro_FYP`) or invoking `& $firebaseExe` with discrete PowerShell array arguments (as done in `scripts/restore-medscan-local.ps1`) avoids this.
2. **GitHub Actions CI workflow path:** `.github/workflows/web_ci.yml` currently resides inside `MedScanPro/MedScanPro/.github/workflows/web_ci.yml` with `working-directory: web`. For GitHub Actions to trigger at repository root, the workflow would need to sit at `.github/workflows/web_ci.yml` with `working-directory: MedScanPro/MedScanPro/web`.
3. **Android generated wrapper/SDK files:** `android/gradlew`, `android/gradlew.bat`, `android/gradle/wrapper/gradle-wrapper.jar`, `android/local.properties`, and `ios/Runner/GeneratedPluginRegistrant.*` are intentionally excluded from Git; `flutter pub get` and `flutter build apk --debug` / `flutter run` regenerate required build plumbing automatically.
