# W7-10: Flutter Mobile Emulator Configuration & Networking

**Milestone:** W7 — Full Local Firebase Integration & FYP Demonstration  
**Client Directory:** `medscan_mobile/`  
**Flutter Version:** `3.47.5`  
**Dart Version:** `3.13.4`  

---

## 1. Emulator Connectivity Switch in Mobile App

In `medscan_mobile/lib/main.dart`, Firebase services are dynamically routed to local emulators using compile-time Dart defines:

```dart
const bool _useEmulator = bool.fromEnvironment('USE_FIREBASE_EMULATOR', defaultValue: false);
const String _explicitHost = String.fromEnvironment('FIREBASE_EMULATOR_HOST', defaultValue: '');
const int _firestorePort = int.fromEnvironment('FIRESTORE_EMULATOR_PORT', defaultValue: 8085);

String _resolveEmulatorHost() {
  if (_explicitHost.isNotEmpty) return _explicitHost;
  if (!kIsWeb && defaultTargetPlatform == TargetPlatform.android) {
    return '10.0.2.2'; // Standard Android Emulator loopback alias
  }
  return 'localhost';
}
```

When `_useEmulator == true`:
```dart
await FirebaseAuth.instance.useAuthEmulator(host, 9099);
FirebaseFirestore.instance.useFirestoreEmulator(host, _firestorePort);
await FirebaseStorage.instance.useStorageEmulator(host, 9199);
```

---

## 2. Platform Running Instructions

### A. Android Virtual Device (AVD / Studio Emulator)
The Android Virtual Device maps the host's `127.0.0.1` to `10.0.2.2`:
```bash
cd medscan_mobile
flutter run --dart-define=USE_FIREBASE_EMULATOR=true
```

### B. Physical Android Phone (Over Local Wi-Fi)
Connect the PC and Android phone to the same Wi-Fi router. Pass the host PC's LAN IP:
```bash
cd medscan_mobile
flutter run --dart-define=USE_FIREBASE_EMULATOR=true --dart-define=FIREBASE_EMULATOR_HOST=192.168.100.8
```

### C. Desktop / Web App
```bash
cd medscan_mobile
flutter run -d chrome --dart-define=USE_FIREBASE_EMULATOR=true
```

---

## 3. Cleartext HTTP Traffic Authorization

Android 9+ (API 28+) enforces encrypted HTTPS traffic by default. Because local emulators operate over standard HTTP, `android:usesCleartextTraffic="true"` was enabled in:
- `medscan_mobile/android/app/src/main/AndroidManifest.xml`
- `medscan_mobile/android/app/src/debug/AndroidManifest.xml`
