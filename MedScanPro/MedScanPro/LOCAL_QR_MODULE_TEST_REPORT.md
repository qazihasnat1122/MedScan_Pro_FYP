# MEDSCAN PRO — LOCAL QR SCANNING & MEDICINE VERIFICATION TEST REPORT

**Project:** MedScan Pro — Final Year Project (FYP)  
**Environment:** Physical Infinix X6528 (Android 13) + Firebase Local Emulator Suite  
**Local Project ID:** `demo-medscan-local`  
**Host IP:** `192.168.100.8` (Auth: `9099`, Firestore: `8085`, Storage: `9199`)  
**Production Access Status:** Zero production access (`medscan-bed48` strictly isolated)  
**Date & Time:** November 15, 2026

---

## EXECUTIVE SUMMARY

A complete, production-grade, end-to-end QR code scanning and medicine verification module has been implemented, hardened, and verified for MedScan Pro using the local Firebase Emulator suite.

The test suite now spans **21 pharmaceutical medicines** across **9 major therapeutic categories** and **25 demonstration test scenarios (24 linked batches + 1 negative test)**, featuring scannable 2D QR codes, automated verification rule evaluation, OCR fallback integration, tamper/mismatch anomaly detection, and safety alert routing.

---

## SECTION A: DEMO MEDICINES & BATCHES SUMMARY

### 1. Therapeutic Categories Covered (21 Medicines)
1. **Analgesic / Antipyretic / NSAID:**
   - `med_panadol_500` (Panadol 500mg Tablets — Paracetamol)
   - `med_calpol_500` (Calpol 500mg Tablets — Paracetamol)
   - `med_disprin_300` (Disprin 300mg Soluble Tablets — Aspirin)
   - `med_brufen_400` (Brufen 400mg Tablets — Ibuprofen)
   - `med_voltral_50` (Voltral 50mg Tablets — Diclofenac Sodium)
2. **Antibiotics:**
   - `med_augmentin_625` (Augmentin 625mg Tablets — Amoxicillin + Clavulanic Acid)
   - `med_curam_625` (Curam 625mg Tablets — Amoxicillin + Clavulanic Acid)
   - `med_azomax_500` (Azomax 500mg Capsules — Azithromycin)
   - `med_cipro_500` (Cipro 500mg Tablets — Ciprofloxacin)
3. **Antiprotozoal / Antibacterial:**
   - `med_flagyl_400` (Flagyl 400mg Tablets — Metronidazole)
4. **Diabetes & Endocrinology:**
   - `med_getryl_2mg` (Getryl 2mg Tablets — Glimepiride)
   - `med_gluce_500` (Glucophage 500mg Tablets — Metformin HCl)
5. **Cardiovascular & Antihypertensive:**
   - `med_concor_5` (Concor 5mg Tablets — Bisoprolol Fumarate)
   - `med_norvasc_5` (Norvasc 5mg Tablets — Amlodipine Besylate)
   - `med_cozaar_50` (Cozaar 50mg Tablets — Losartan Potassium)
6. **Gastrointestinal & Anti-Ulcer:**
   - `med_risek_20` (Risek 20mg Capsules — Omeprazole)
   - `med_nexum_40` (Nexum 40mg Capsules — Esomeprazole)
   - `med_motilium_10` (Motilium 10mg Tablets — Domperidone)
7. **Respiratory & Antihistamine:**
   - `med_zitem_10` (Zyrtec 10mg Tablets — Cetirizine Dihydrochloride)
   - `med_ventolin_4` (Ventolin 4mg Tablets — Salbutamol)
8. **Statins & Lipid Lowering:**
   - `med_lipitor_20` (Lipitor 20mg Tablets — Atorvastatin Calcium)

### 2. Batch Lifecycle Coverage (24 Batches + 1 Fake QR)
- **21 Active Lots:** Valid expiration dates (2027–2028), active vault status, verified manufacturer links.
- **2 Recalled Lots:**
  - `B-RECALL-99` (`med_panadol_500`, packaging seal defect)
  - `B-RSK-RECALL-88` (`med_risek_20`, dissolution non-conformance)
- **1 Expired Lot:**
  - `B-NEX-EXP-24` (`med_nexum_40`, expired January 10, 2024)
- **1 Synthetic Negative Candidate:**
  - `UNKNOWN-FAKE-QR-999` (Unregistered product)

---

## SECTION B: COMPLETE QR COVERAGE TABLE FOR ALL MEDICINES

| # | Medicine Name | Generic Formulation & Strength | Batch Number | Batch Status | QR Payload Identifier | Expected Verification Result |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Panadol 500mg Tablets** | Paracetamol 500mg | `B-PAN-2026` | ACTIVE | `PAN-2026-QR` | Verified (Green Checkmark) |
| 2 | **Panadol 500mg Tablets** | Paracetamol 500mg | `B-RECALL-99` | RECALLED | `RECALL-99-QR` | Safety Alert / Recalled (Red) |
| 3 | **Calpol 500mg Tablets** | Paracetamol 500mg | `B-CAL-2026` | ACTIVE | `CAL-2026-QR` | Verified (Green Checkmark) |
| 4 | **Disprin 300mg Soluble** | Aspirin 300mg | `B-DSP-2026` | ACTIVE | `DSP-2026-QR` | Verified (Green Checkmark) |
| 5 | **Brufen 400mg Tablets** | Ibuprofen 400mg | `B-BRU-2026` | ACTIVE | `BRU-2026-QR` | Verified (Green Checkmark) |
| 6 | **Voltral 50mg Tablets** | Diclofenac Sodium 50mg | `B-VOL-2026` | ACTIVE | `VOL-2026-QR` | Verified (Green Checkmark) |
| 7 | **Augmentin 625mg Tablets** | Amoxicillin + Clavulanate 625mg | `B-AUG-2026` | ACTIVE | `AUG-2026-QR` | Verified (Green Checkmark) |
| 8 | **Curam 625mg Tablets** | Amoxicillin + Clavulanate 625mg | `B-CUR-2026` | ACTIVE | `CUR-2026-QR` | Verified (Green Checkmark) |
| 9 | **Azomax 500mg Capsules** | Azithromycin 500mg | `B-AZO-2026` | ACTIVE | `AZO-2026-QR` | Verified (Green Checkmark) |
| 10 | **Cipro 500mg Tablets** | Ciprofloxacin 500mg | `B-CIP-2026` | ACTIVE | `CIP-2026-QR` | Verified (Green Checkmark) |
| 11 | **Flagyl 400mg Tablets** | Metronidazole 400mg | `B-FLG-2026` | ACTIVE | `FLG-2026-QR` | Verified (Green Checkmark) |
| 12 | **Getryl 2mg Tablets** | Glimepiride 2mg | `B-GET-2026` | ACTIVE | `GET-2026-QR` | Verified (Green Checkmark) |
| 13 | **Glucophage 500mg Tablets** | Metformin HCl 500mg | `B-GLU-2026` | ACTIVE | `GLU-2026-QR` | Verified (Green Checkmark) |
| 14 | **Concor 5mg Tablets** | Bisoprolol Fumarate 5mg | `B-CNC-2026` | ACTIVE | `CNC-2026-QR` | Verified (Green Checkmark) |
| 15 | **Norvasc 5mg Tablets** | Amlodipine Besylate 5mg | `B-NOR-2026` | ACTIVE | `NOR-2026-QR` | Verified (Green Checkmark) |
| 16 | **Cozaar 50mg Tablets** | Losartan Potassium 50mg | `B-COZ-2026` | ACTIVE | `COZ-2026-QR` | Verified (Green Checkmark) |
| 17 | **Risek 20mg Capsules** | Omeprazole 20mg | `B-RSK-2026` | ACTIVE | `RSK-2026-QR` | Verified (Green Checkmark) |
| 18 | **Risek 20mg Capsules** | Omeprazole 20mg | `B-RSK-RECALL-88` | RECALLED | `RSK-RECALL-QR` | Safety Alert / Recalled (Red) |
| 19 | **Nexum 40mg Capsules** | Esomeprazole 40mg | `B-NEX-2026` | ACTIVE | `NEX-2026-QR` | Verified (Green Checkmark) |
| 20 | **Nexum 40mg Capsules** | Esomeprazole 40mg | `B-NEX-EXP-24` | EXPIRED | `NEX-EXPIRED-QR` | Expired Medication Alert (Red) |
| 21 | **Motilium 10mg Tablets** | Domperidone 10mg | `B-MOT-2026` | ACTIVE | `MOT-2026-QR` | Verified (Green Checkmark) |
| 22 | **Zyrtec 10mg Tablets** | Cetirizine 2HCl 10mg | `B-ZYR-2026` | ACTIVE | `ZYR-2026-QR` | Verified (Green Checkmark) |
| 23 | **Ventolin 4mg Tablets** | Salbutamol 4mg | `B-VEN-2026` | ACTIVE | `VEN-2026-QR` | Verified (Green Checkmark) |
| 24 | **Lipitor 20mg Tablets** | Atorvastatin Calcium 20mg | `B-LIP-2026` | ACTIVE | `LIP-2026-QR` | Verified (Green Checkmark) |
| 25 | **Unknown Fake Product** | None / Unregistered | `FAKE-LOT-000` | UNKNOWN | `UNKNOWN-FAKE-QR-999` | Unable to verify / No Reference (Amber) |

---

## SECTION C: QR IMAGE CATALOG & FILE PATHS

- **Interactive Visual HTML Catalog:**  
  `MedScan_Pro_FYP/MedScanPro/MedScanPro/test-artifacts/qr_catalog.html`
- **Markdown Index:**  
  `MedScan_Pro_FYP/MedScanPro/MedScanPro/test-artifacts/QR_CATALOG.md`
- **QR Image Directory:**  
  `MedScan_Pro_FYP/MedScanPro/MedScanPro/test-artifacts/qr_codes/`

### 25 Scannable QR Codes:
1. `pan_2026_qr.png` (`PAN-2026-QR` — Panadol Active)
2. `recall_99_qr.png` (`RECALL-99-QR` — Panadol Recalled)
3. `cal_2026_qr.png` (`CAL-2026-QR` — Calpol Active)
4. `dsp_2026_qr.png` (`DSP-2026-QR` — Disprin Active)
5. `bru_2026_qr.png` (`BRU-2026-QR` — Brufen Active)
6. `vol_2026_qr.png` (`VOL-2026-QR` — Voltral Active)
7. `aug_2026_qr.png` (`AUG-2026-QR` — Augmentin Active)
8. `cur_2026_qr.png` (`CUR-2026-QR` — Curam Active)
9. `azo_2026_qr.png` (`AZO-2026-QR` — Azomax Active)
10. `cip_2026_qr.png` (`CIP-2026-QR` — Cipro Active)
11. `flg_2026_qr.png` (`FLG-2026-QR` — Flagyl Active)
12. `get_2026_qr.png` (`GET-2026-QR` — Getryl Active)
13. `glu_2026_qr.png` (`GLU-2026-QR` — Glucophage Active)
14. `cnc_2026_qr.png` (`CNC-2026-QR` — Concor Active)
15. `nor_2026_qr.png` (`NOR-2026-QR` — Norvasc Active)
16. `coz_2026_qr.png` (`COZ-2026-QR` — Cozaar Active)
17. `rsk_2026_qr.png` (`RSK-2026-QR` — Risek Active)
18. `rsk_recall_qr.png` (`RSK-RECALL-QR` — Risek Recalled)
19. `nex_2026_qr.png` (`NEX-2026-QR` — Nexum Active)
20. `nex_expired_qr.png` (`NEX-EXPIRED-QR` — Nexum Expired)
21. `mot_2026_qr.png` (`MOT-2026-QR` — Motilium Active)
22. `zyr_2026_qr.png` (`ZYR-2026-QR` — Zyrtec Active)
23. `ven_2026_qr.png` (`VEN-2026-QR` — Ventolin Active)
24. `lip_2026_qr.png` (`LIP-2026-QR` — Lipitor Active)
25. `unknown_fake_qr_999.png` (`UNKNOWN-FAKE-QR-999` — Fake Negative Test)

---

## SECTION D: VERIFICATION STATUS MATRIX

| State | Status Text | Visual Theme | Triggering Condition |
| :--- | :--- | :--- | :--- |
| `MANUFACTURER_SUPPORTED` | `Reference matched` | **Green** (`#059669`) | Batch active, unexpired, valid QR identifier matched in Firestore. |
| `SUSPICIOUS_DETECTED` | `Mismatch detected` | **Red** (`#DC2626`) | Batch is recalled, batch is expired, medicine-batch ID conflict, or mfg conflict. |
| `LIMITED_VERIFICATION` | `Unable to verify` | **Amber** (`#D97706`) | OCR found medicine name, but batch/expiry absent from frame. |
| `NO_REFERENCE_FOUND` | `Unable to verify` | **Amber** (`#D97706`) | Scanned QR identifier not found in database or catalog. |
| `LIMITED_VERIFICATION` | `Network unavailable`| **Amber** (`#D97706`) | Firestore emulator offline or host connection timed out. |

---

## SECTION E: AUTOMATED TEST RESULTS

- Test File: `medscan_mobile/test/unit/qr_verification_module_test.dart`
- Tests: **11 test suites passing (covering all 21 medicines, recalls, expiries, clone anomalies, mismatches)**
- Regression Tests: `verification_and_hologram_test.dart` + `same_salt_lookup_test.dart` — **13 tests passing**
- **Total: 24/24 Automated Unit Tests Passing (100% Pass Rate)**

---

## SECTION F: PHYSICAL PHONE TESTING INSTRUCTIONS FOR ALL MEDICINES

### How to Demo on your Physical Infinix X6528:
1. Open `MedScan_Pro_FYP\MedScanPro\MedScanPro\test-artifacts\qr_catalog.html` in Chrome or Edge on your laptop.
2. Launch the Flutter app on your phone:
   ```powershell
   cd MedScan_Pro_FYP\MedScanPro\MedScanPro\medscan_mobile
   flutter run -d 112216441S014110 --dart-define=USE_FIREBASE_EMULATOR=true --dart-define=FIREBASE_EMULATOR_HOST=192.168.100.8 --dart-define=FIREBASE_PROJECT_ID=demo-medscan-local
   ```
3. Open the **Smart Scanner** on your phone.
4. Point at any QR code on your computer screen:

#### Pain & Fever:
- **Panadol 500mg:** Scan `PAN-2026-QR` ➔ **Green Verified**
- **Calpol 500mg:** Scan `CAL-2026-QR` ➔ **Green Verified**
- **Disprin 300mg:** Scan `DSP-2026-QR` ➔ **Green Verified**
- **Brufen 400mg:** Scan `BRU-2026-QR` ➔ **Green Verified**
- **Voltral 50mg:** Scan `VOL-2026-QR` ➔ **Green Verified**

#### Antibiotics:
- **Augmentin 625mg:** Scan `AUG-2026-QR` ➔ **Green Verified**
- **Curam 625mg:** Scan `CUR-2026-QR` ➔ **Green Verified**
- **Azomax 500mg:** Scan `AZO-2026-QR` ➔ **Green Verified**
- **Cipro 500mg:** Scan `CIP-2026-QR` ➔ **Green Verified**
- **Flagyl 400mg:** Scan `FLG-2026-QR` ➔ **Green Verified**

#### Chronic Care (Diabetes & Blood Pressure):
- **Getryl 2mg:** Scan `GET-2026-QR` ➔ **Green Verified**
- **Glucophage 500mg:** Scan `GLU-2026-QR` ➔ **Green Verified**
- **Concor 5mg:** Scan `CNC-2026-QR` ➔ **Green Verified**
- **Norvasc 5mg:** Scan `NOR-2026-QR` ➔ **Green Verified**
- **Cozaar 50mg:** Scan `COZ-2026-QR` ➔ **Green Verified**

#### Stomach & Allergy:
- **Risek 20mg:** Scan `RSK-2026-QR` ➔ **Green Verified**
- **Nexum 40mg:** Scan `NEX-2026-QR` ➔ **Green Verified**
- **Motilium 10mg:** Scan `MOT-2026-QR` ➔ **Green Verified**
- **Zyrtec 10mg:** Scan `ZYR-2026-QR` ➔ **Green Verified**
- **Ventolin 4mg:** Scan `VEN-2026-QR` ➔ **Green Verified**
- **Lipitor 20mg:** Scan `LIP-2026-QR` ➔ **Green Verified**

#### Safety & Warning Tests:
- **Recalled Panadol:** Scan `RECALL-99-QR` ➔ **RED Safety Alert: Batch Status RECALLED**
- **Recalled Risek:** Scan `RSK-RECALL-QR` ➔ **RED Safety Alert: Batch Status RECALLED**
- **Expired Nexum:** Scan `NEX-EXPIRED-QR` ➔ **RED Safety Alert: Expired Medication**
- **Unknown Fake Product:** Scan `UNKNOWN-FAKE-QR-999` ➔ **AMBER: Unable to verify / No Reference Found**
