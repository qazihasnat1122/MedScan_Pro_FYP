# MedScan Pro — Same-Salt Alternative Finder Expansion Test Report

**Project:** MedScan Pro FYP  
**Module:** Same-Salt Alternative Finder (`same_salt_finder_screen.dart` & `medicine_lookup_repository.dart`)  
**Date:** November 16, 2026  
**Test Suite Status:** 62 / 62 Unit & Regression Tests PASSED  

---

## 1. Module Capabilities & Expansion Goals

The Same-Salt Alternative Finder was enhanced to support the 100-medicine expanded database with the following key capabilities:
1. **Multi-Source Discovery:** Seamlessly indexes both **`Verified Registry`** (21 local demo medicines with manufacturer vault batches) and **`Reference Formulary`** (79 clinical benchmark formulations).
2. **Distinct Visual Badging:**
   - **`Verified Registry`**: Blue (`#2563EB`) with `Icons.verified_outlined`
   - **`Reference Formulary`**: Purple (`#7C3AED`) with `Icons.menu_book_outlined`
3. **Formulation Matching Accuracy:**
   - Exact strength and dosage form match: `"Same Ingredient & Strength"` (Green `#059669`)
   - Different strength or dosage form match: `"Same Active Ingredient"` (Sky Blue `#0284C7`)
   - The phrase `"Exact Bioequivalent Match"` was completely removed.
4. **Interactive Medicine Details Sheet:** Tapping any candidate card opens a dedicated `_showCandidateDetails` bottom sheet with specifications, match explanation, clinical notes, and a "Done" button.
5. **Responsive Typography:** Badges and evidence lines wrap gracefully on narrow Android screens (e.g. Infinix X6528, 360–400dp width) without clipping.

---

## 2. Automated Test Results Summary

| Test Suite File | Test Scope | Result | Passing / Total |
| :--- | :--- | :---: | :---: |
| `qr_verification_module_test.dart` | QR verification, batch lookup, recalled/expired safety, duplicate anomaly | **PASS** | 11 / 11 |
| `scan_session_isolation_test.dart` | Session isolation, no cross-scan contamination, camera debounce | **PASS** | 14 / 14 |
| `verification_history_test.dart` | History status mapping, single deletion, audit log preservation | **PASS** | 12 / 12 |
| `verification_and_hologram_test.dart` | Package OCR matching, barcode lookup, telemetry models | **PASS** | 9 / 9 |
| `same_salt_lookup_test.dart` | Salt normalization, self-exclusion, network error handling | **PASS** | 6 / 6 |
| `expansion_100_medicines_test.dart` | **100-medicine expansion, unique IDs, source badges, clinical gates** | **PASS** | 10 / 10 |
| **Total Automated Tests** | | **PASS** | **62 / 62** |

---

## 3. Same-Salt Group Verification Matrix

| Target Generic Salt | Example Query | Total Alternatives Found | Exact Matches (`Same Ingredient & Strength`) | Other Formulations (`Same Active Ingredient`) | Source Badges Displayed |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **Paracetamol** | `Panadol` or `Paracetamol` | 3 | Calpol 500mg, Febrol 500mg, Disprol 500mg | Panadol Extra (500/65mg) | Verified Registry (Calpol), Reference Formulary (Febrol, Disprol) |
| **Ibuprofen** | `Brufen` | 2 | Profen 400mg, Artofen 400mg | Brufen 200mg | Reference Formulary (Profen, Artofen, Brufen 200) |
| **Diclofenac Sodium** | `Voltral` | 2 | Dicloran 50mg, Dianic 50mg | Caflam 50mg (Potassium salt) | Reference Formulary (Dicloran, Dianic) |
| **Omeprazole** | `Risek` | 2 | Omez 20mg, Omega 20mg | Risek 40mg | Reference Formulary (Omez, Omega, Risek 40) |
| **Co-Amoxiclav** | `Augmentin` | 2 | Curam 625mg, Klavox 625mg | Augmentin 1g | Verified Registry (Curam), Reference Formulary (Klavox, Augmentin 1g) |
| **Glimepiride** | `Getryl` | 2 | Amaryl 2mg, Evopride 2mg | Getryl 1mg, Getryl 3mg | Reference Formulary (Amaryl, Evopride, Getryl 1mg/3mg) |
| **Amlodipine** | `Norvasc` | 2 | Amlocard 5mg, Lodipin 5mg | Norvasc 10mg | Reference Formulary (Amlocard, Lodipin, Norvasc 10) |
| **Cefixime** | `Cefspan` | 2 | Maxima 400mg, Caricef 400mg | — | Reference Formulary (Maxima, Caricef) |
| **Montelukast** | `Montiget` | 2 | Myteka 10mg, Romilast 10mg | — | Reference Formulary (Myteka, Romilast) |

---

## 4. Physical-Phone Retest Instructions (Infinix X6528)

To confirm on the physical phone:

1. **Launch App:** Open MedScan Pro on the connected Infinix X6528.
2. **Navigate to Finder:** Tap **Same-Salt Alternative Finder** from the main dashboard or side drawer.
3. **Test Search 1 (Paracetamol):**
   - Type `"Panadol"` and press search.
   - Verify **Calpol 500mg** appears with the blue **`Verified Registry`** badge.
   - Verify **Febrol 500mg** and **Disprol 500mg** appear with the purple **`Reference Formulary`** badge.
   - Tap **Disprol 500mg** card: confirm the Medicine Details modal sheet opens smoothly, displays all specifications, and closes with the **Done** button.
4. **Test Search 2 (Co-Amoxiclav):**
   - Type `"Augmentin"` and press search.
   - Verify **Curam 625mg** displays the blue **`Verified Registry`** badge.
   - Verify **Klavox 625mg** displays the purple **`Reference Formulary`** badge.
5. **Test Search 3 (New Group - Montelukast):**
   - Type `"Montiget"` or `"Montelukast"`.
   - Verify **Myteka 10mg** and **Romilast 10mg** appear with the purple **`Reference Formulary`** badge.
6. **Test QR Scanner Safety:**
   - Scan **Panadol** (`PAN-2026-QR`): confirm it verifies **Green (`Reference matched`)**.
   - Note: The 79 new reference medicines have no QR batches and will never falsely verify as green without registered batches.
