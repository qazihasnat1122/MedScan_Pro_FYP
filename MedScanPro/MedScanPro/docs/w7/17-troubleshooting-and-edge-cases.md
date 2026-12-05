# W7-17: Troubleshooting and Diagnostic Guide

**Milestone:** W7 — Full Local Firebase Integration & FYP Demonstration  

---

## 1. Common Diagnostics & Solutions

### A. Port 8080 Collision
- **Symptom**: `Error: Could not start Firestore Emulator, port taken.`
- **Cause**: Windows background process (`AgentService`, Tomcat, etc.) occupies port 8080.
- **Solution**: Firestore emulator is configured on **port 8085** in `firebase.json` and `.env.local`. Ensure your environment variables reflect `FIRESTORE_EMULATOR_HOST=127.0.0.1:8085`.

### B. Mobile App Timeout When Querying Firestore Over Wi-Fi
- **Symptom**: Mobile verification spinner hangs or shows timeout error.
- **Cause**: Host PC's Windows Defender Firewall blocks inbound traffic on ports 9099 / 8085.
- **Solution**:
  1. Open PowerShell as Administrator.
  2. Allow inbound traffic on emulator ports:
     ```powershell
     New-NetFirewallRule -DisplayName "Firebase Emulators" -Direction Inbound -LocalPort 9099,8085,9199,4000 -Protocol TCP -Action Allow
     ```
  3. Ensure both PC and phone are on the exact same Wi-Fi SSID (not AP isolated).

### C. Android Cleartext HTTP Network Error
- **Symptom**: `CLEARTEXT communication to 192.168.x.x not permitted by network security policy`.
- **Cause**: Android 9+ default security policy blocks plaintext HTTP.
- **Solution**: Enabled `android:usesCleartextTraffic="true"` in `medscan_mobile/android/app/src/main/AndroidManifest.xml`.

### D. Java Runtime Not Found
- **Symptom**: Firestore emulator fails to start with `Java not found`.
- **Solution**: Ensure JDK 11+ is installed (verified JDK 24.0.2 is in `PATH`).
