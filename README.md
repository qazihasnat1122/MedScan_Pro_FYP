# MedScan Pro — Final Year Project (FYP)

**End-to-End Medicine Verification, Regulatory Oversight & Patient Safety Platform**

MedScan Pro is a multi-platform medicine verification and pharmacovigilance system combining a Flutter mobile application for patients/consumers, a Next.js 14 public website, a Pharmaceutical Company Portal, an Admin/DRAP Regulatory Oversight Portal, and Firebase Cloud Functions backed by strict Firestore and Storage security rules.

> **Authoritative Final Branch:** `final-medscan-pro`  
> **Repository:** `https://github.com/qazihasnat1122/MedScan_Pro_FYP.git`

---

## Architecture & Repository Structure

```text
MedScan_Pro_FYP/
├── .github/workflows/
│   ├── web_ci.yml                         # Next.js type-check, audit, test, build & Docker validation
│   └── build_ios.yml                      # Unsigned iOS IPA build workflow (manual/main)
├── MedScanPro/MedScanPro/
│   ├── medscan_mobile/                    # Flutter mobile app (Android/iOS), EN/UR + RTL, Light/Dark
│   ├── medscan_web/                       # Flutter Web administration module
│   ├── web/                               # Next.js 14 public site, Company Portal, Admin Portal & Playwright E2E
│   ├── functions/                         # Firebase Cloud Functions v2 (extractPrescription, chatConsultant)
│   ├── scripts/                           # Windows PowerShell launchers, health checks, backup/restore utilities
│   ├── test-artifacts/                    # Verified test logs, Playwright JSON/HTML reports, screenshots & QR catalog
│   ├── firestore.rules                    # Firestore RBAC & tenant-isolation security rules
│   ├── storage.rules                      # Firebase Storage security rules
│   └── firebase.json                      # Local Firebase Emulator Suite configuration
├── docs/                                  # Phase documentation, security & excluded-files policy
├── RESTORATION_MANIFEST.md                # Full portability, archive & restoration guide
└── README.md                              # This document
```

### Core Platform Capabilities
- **Consumer Mobile App (`medscan_mobile`):** QR/barcode and on-device ML Kit OCR packaging verification, DRAP 100-medicine reference catalog, medicine price checker, same-salt alternative finder, prescription upload/extraction/review, MedBot AI & offline clinical assistant, drug interaction checker, nearby pharmacy discovery, dose reminders & notifications, safety alerts/recalls, suspicious medicine & ADR reporting, Emergency Medical QR & SOS, English/Urdu localization with RTL, and Light/Dark themes.
- **Public Website & Portals (`web`):** Public landing & medicine safety overview, Pharmaceutical Company self-registration and portal (medicine submissions, batch serialization, price proposals, recall requests, team management), and Admin/DRAP portal (company accreditation, medicine/batch/price/recall approvals, safety alerts, suspicious/ADR report inboxes, audit logs).

---

## Local Firebase Demonstration Environment

MedScan Pro runs completely locally on the **Firebase Emulator Suite** (`demo-medscan-local`) without touching any production cloud project:

| Service | Local Address / Port |
| :--- | :--- |
| Next.js Web, Company & Admin Portals | `http://localhost:3000` (`/`, `/company/dashboard`, `/admin`) |
| Firebase Emulator UI | `http://localhost:4000` |
| Firebase Auth Emulator | `127.0.0.1:9099` |
| Cloud Firestore Emulator | `127.0.0.1:8085` |
| Cloud Storage Emulator | `127.0.0.1:9199` |

### Default Local Demonstration Accounts (`demo-medscan-local`)
- **Super Admin:** `superadmin@medscan.local` / `AdminPassword123!`
- **Central Admin:** `admin@medscan.local` / `AdminPassword123!`
- **Company Owner (GSK Pakistan):** `owner@pharma.local` / `CompanyPassword123!`
- **Regulatory Officer (GSK Pakistan):** `compliance@pharma.local` / `CompanyPassword123!`
- **Consumer / Patient:** `consumer@medscan.local` / `ConsumerPassword123!`

---

## Prerequisites (Windows / Cross-Platform)

| Tool | Recommended Version |
| :--- | :--- |
| Flutter SDK | `^3.9.0` (Dart `^3.9.0`) |
| Java JDK | 17+ (`JAVA_HOME` configured; required for Gradle & Firestore Emulator) |
| Node.js & npm | Node.js `20+` |
| Firebase CLI | Latest (`npm install -g firebase-tools`) |
| Android SDK | API 33+ (Android 13+) for mobile builds |
| Python | 3.10+ (`cryptography` package) — only if decrypting the private owner archive |

---

## Clean Clone, Restoration & Startup Instructions

### 1. Clone the Final Branch
```powershell
git clone -b final-medscan-pro https://github.com/qazihasnat1122/MedScan_Pro_FYP.git
cd MedScan_Pro_FYP
```

### 2. Restore Local Environment & Emulator Dataset

**Option A — Project Owner (Encrypted Private Restoration Package):**  
Sensitive local files (`web/.env.local`, `web/.env.automation`, `medscan_mobile/android/local.properties`, and the original 100-medicine + active-session Firebase Emulator exports) are stored outside Git in the encrypted offline archive (`MedScan_Pro_Private_Restoration_Package`). Restore them using the secure interactive prompt (never pass the passphrase as a command-line argument):

```powershell
python "<path-to-archive>\restore_package.py" "<path-to-cloned-MedScan_Pro_FYP>"
```

**Option B — Collaborator Setup (No Private Archive Required):**  
Copy `MedScanPro/MedScanPro/web/.env.example` to `MedScanPro/MedScanPro/web/.env.local` (configured for `demo-medscan-local` emulators), start the Firebase Emulators, and run `npm run seed:emulator` inside `MedScanPro/MedScanPro/web`. See [RESTORATION_MANIFEST.md](RESTORATION_MANIFEST.md) for complete steps.

### 3. Install Dependencies
```powershell
cd MedScanPro\MedScanPro\web
npm ci

cd ..\medscan_mobile
flutter pub get
```

### 4. Start the Local Demonstration Stack
From `MedScanPro\MedScanPro`:
```powershell
.\scripts\start-medscan-launcher.ps1
```
To stop all local emulators and servers cleanly (exporting active emulator state first):
```powershell
.\scripts\stop-medscan-local.ps1
```

### 5. Run the Flutter Mobile App Against Local Emulators
From `MedScanPro\MedScanPro\medscan_mobile`:
```powershell
# Android Emulator (AVD)
flutter run --dart-define=USE_FIREBASE_EMULATOR=true

# Physical Android phone over LAN Wi-Fi (replace <LAN_IP> with your host IPv4)
flutter run --dart-define=USE_FIREBASE_EMULATOR=true --dart-define=FIREBASE_EMULATOR_HOST=<LAN_IP>
```

---

## Verified Automated Testing Results

| Suite | Command | Verified Result | Notes |
| :--- | :--- | :--- | :--- |
| **Flutter Static Analysis** | `flutter analyze` | **0 issues** (`EXIT 0`) | Verified on fresh clone |
| **Flutter Regression Suite** | `flutter test` | **330 / 330 passed** (`EXIT 0`) | Includes `MOB-E2E-01`–`MOB-E2E-15` host widget tests; verified on fresh clone |
| **Flutter Android Debug APK** | `flutter build apk --debug` | **Built `app-debug.apk`** | Verified on fresh clone |
| **Physical Android Integration** | `flutter test integration_test/app_e2e_test.dart` | **15 / 15 passed** | Executed on physical Infinix X6528 against isolated emulator ports; log preserved in `test-artifacts/` |
| **Web TypeScript & Contract Audit** | `npm run type-check` / `npm run audit:data` | **PASSED** (`EXIT 0`) | Verified on fresh clone |
| **Next.js Production Build** | `npm run build` | **53/53 routes compiled** (`EXIT 0`) | Verified on fresh clone |
| **Web Unit, API & Contract Suite** | `npm test` (with emulators + Next.js `:3000`) | **101 / 101 passed** across 13 suites (`EXIT 0`) | Verified on fresh clone |
| **Playwright Web E2E Suite** | `npx playwright test` (with emulators + Next.js `:3001`) | **10 / 10 passed** (`WEB-E2E-01`–`WEB-E2E-10`, `EXIT 0`) | Verified on fresh clone; HTML & JSON reports in `test-artifacts/` |

> **Scope & Verification Disclosures:** On-device physical Android integration tests require a connected USB Android handset, and live Cloud Gemini prescription extraction / AI chat require a valid server-side `GEMINI_API_KEY` (otherwise MedScan Pro uses its built-in offline clinical reasoning engine and on-device ML Kit OCR).

---

## Security & Excluded Files

Private API keys, service-account keys, keystores, local SDK pointers (`local.properties`), and local Firebase Emulator exports are strictly excluded from Git. See [docs/EXCLUDED_FILES.md](docs/EXCLUDED_FILES.md) and [RESTORATION_MANIFEST.md](RESTORATION_MANIFEST.md) for the complete policy and checksum verification details.

---

## License

This project is a Final Year Project (FYP) academic submission and is not licensed for public redistribution.
