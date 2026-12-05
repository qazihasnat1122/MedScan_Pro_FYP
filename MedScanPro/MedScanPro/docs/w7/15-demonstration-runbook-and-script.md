# W7-15: Final Year Project (FYP) Demonstration Runbook & Script

**Milestone:** W7 — Full Local Firebase Integration & FYP Demonstration  
**Target Audience:** FYP Evaluation Jury / Academic Defense Committee  
**Total Demonstration Time:** ~10 minutes  

---

## 1. Setup Phase (2 Minutes Prior)

1. Open PowerShell terminal in project root.
2. Run `.\scripts\check-medscan-local.ps1` to confirm tools and obtain Wi-Fi LAN IP (e.g. `192.168.100.8`).
3. Run `.\scripts\start-medscan-local.ps1`. Wait for:
   - Emulators running on ports 9099, 8085, 9199, 4000.
   - Demo records seeded.
   - Next.js running on `http://localhost:3000`.
4. Open Chrome browser with two tabs:
   - Tab 1: `http://localhost:3000/login`
   - Tab 2: `http://localhost:4000` (Firebase Emulator Console)
5. Start Flutter Mobile on Android device or emulator:
   ```bash
   cd medscan_mobile
   flutter run --dart-define=USE_FIREBASE_EMULATOR=true
   ```

---

## 2. Live Demonstration Script (Step-by-Step)

### Act 1: The Regulatory & Central Admin Portal (3 Minutes)
- **Speaker**: *"First, we demonstrate the Central Admin Portal used by the Drug Regulatory Authority of Pakistan (DRAP)."*
- **Action**: Log in with `admin@medscan.local` / `AdminPassword123!`.
- **Display**: Show Central Admin Dashboard, registered companies, and pending submissions.
- **Live Interaction**: Review pending company `CureMax Laboratories` and approve it live.
- **Showcase**: Show real-time update in Firebase Emulator UI (`http://localhost:4000/firestore`).

### Act 2: The Pharmaceutical Company Portal (3 Minutes)
- **Speaker**: *"Now we switch to GlaxoSmithKline Pakistan's portal."*
- **Action**: Open incognito window, log in with `compliance@pharma.local` / `CompanyPassword123!`.
- **Display**: Show GSK's verified catalog (Panadol 500mg, Augmentin 625mg) and production batches (`B-PAN-2026`).
- **Live Interaction**: Submit a new medicine batch or request emergency recall for a contaminated lot.

### Act 3: Mobile Consumer Verification & Anti-Counterfeit Detection (4 Minutes)
- **Speaker**: *"Now let's experience the patient side using the Flutter mobile app."*
- **Scenario A (Genuine Medicine Verification)**:
  - Point mobile camera or enter batch `B-PAN-2026`.
  - **Result**: Green screen — **GENUINE MEDICINE VERIFIED**, displaying manufacturing date, expiry date, DRAP registration #012345, and maximum retail price.
- **Scenario B (Recalled Medicine Detection)**:
  - Enter batch `B-RECALL-99`.
  - **Result**: Red screen — **BATCH RECALLED OR SUSPICIOUS**, warning patient not to consume and providing return instructions.
- **Scenario C (Counterfeit / Unknown Medicine)**:
  - Enter arbitrary fake code `FAKE-XYZ-999`.
  - **Result**: Amber/Red screen — **NO REFERENCE FOUND IN DRAP MASTER DATABASE**.

---

## 3. Defense Conclusion & Key Value Takeaways
- Complete integration across Web, Mobile, and Cloud Data models.
- Strict multi-tenant RBAC enforcement.
- 100% zero cloud costs during all development and evaluation phases.
