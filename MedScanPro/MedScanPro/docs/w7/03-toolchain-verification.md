# W7-03: Toolchain and Environment Verification

**Milestone:** W7 — Full Local Firebase Integration & FYP Demonstration  
**Host Environment:** Windows 11 Enterprise (x64)  
**Status:** ALL TOOLS VERIFIED & OPERATIONAL  

---

## 1. Verified Toolchain Matrix

The following tools have been independently verified on the host system:

| Tool | Required Version | Installed Version | Path / Executable | Verification Evidence |
| :--- | :--- | :--- | :--- | :--- |
| **Node.js** | `>= 18.0.0` | `v24.11.1` | `C:\Program Files\nodejs\node.exe` | `node --version` exited 0 |
| **npm** | `>= 9.0.0` | `11.6.2` | `C:\Program Files\nodejs\npm.cmd` | `npm --version` exited 0 |
| **Java JDK** | `>= 11.0` | `24.0.2` (2025-07-15) | `C:\Program Files\Java\jdk-24\bin\java.exe` | Required for Firestore Emulator JAR |
| **Firebase CLI** | `>= 12.0.0` | `15.31.0` | Global npm package | `firebase --version` exited 0 |
| **Flutter SDK** | `>= 3.20.0` | `3.47.5` (channel stable) | `C:\src\flutter\bin\flutter.bat` | `flutter --version` exited 0 |
| **Dart SDK** | `>= 3.4.0` | `3.13.4` | Bundled with Flutter SDK | `dart --version` exited 0 |

---

## 2. Java Runtime Validation for Firestore Emulator

The Cloud Firestore Emulator is a Java-based runtime distributed as a JAR package (`cloud-firestore-emulator-v1.22.0.jar`).
- Tested with Java 24.0.2:
  ```
  java version "24.0.2" 2025-07-15
  Java(TM) SE Runtime Environment (build 24.0.2+12-38)
  Java HotSpot(TM) 64-Bit Server VM (build 24.0.2+12-38, mixed mode, sharing)
  ```
- Result: Firestore emulator starts cleanly, creates SQLite temporary indexes in memory, and exposes WebSocket sync on port 9150.

---

## 3. Flutter Toolchain & Dependencies

- Package dependencies verified in `medscan_mobile/pubspec.yaml`:
  - `firebase_core: ^4.15.0`
  - `firebase_auth: ^6.7.0`
  - `cloud_firestore: ^6.10.0`
  - `firebase_storage: ^13.6.0`
- `flutter analyze`: Passed with 0 errors across all 805 lines of mobile repository and UI code.
