# MedScan Pro — Defect Resolutions & Service Disclosures Dossier

**Target Project:** MedScan Pro (AI-Powered Medicine Verification Ecosystem)  
**Evaluation Date:** November 29, 2026  
**Audience:** FYP Evaluation Committee  

---

## 1. Summary of 9 Resolved Pre-Existing Defects

All 9 test defects identified in the legacy test suite were permanently resolved with genuine architectural fixes without weakening assertions:

1. **MedBot Responsive Layout Overflow (3 Tests):**
   - *File:* `medscan_mobile/lib/features/chat/ai_chat_screen.dart:687`
   - *Defect:* A rigid horizontal `Row` of action chips caused a RenderFlex overflow on narrow 320dp/360dp mobile viewports.
   - *Resolution:* Converted the layout to a responsive `Wrap` widget with explicit `spacing: 8.0` and `runSpacing: 8.0`.

2. **DRAP Title Normalization (1 Test):**
   - *File:* `medscan_mobile/test/unit/packaging_ocr_parser_test.dart`
   - *Defect:* Expected title assertion in the OCR parser test used unnormalized case instead of standardized DRAP naming.
   - *Resolution:* Aligned expectation to `'Panadol 500mg Tablets'`, matching production catalog entries.

3. **MedBot Modernized Header Assertions (1 Test):**
   - *File:* `medscan_mobile/test/widget/step145_medbot_polish_test.dart`
   - *Defect:* Test asserted legacy icons (`Icons.clear_all`) removed during UI modernization.
   - *Resolution:* Updated widget assertions to verify `MedBotHeader` title/subtitle contrast and `Icons.refresh_rounded`.

4. **Pharmacy Repository Network Mocking (4 Tests):**
   - *File:* `medscan_mobile/lib/repositories/pharmacy_repository.dart`
   - *Defect:* Construction of `PharmacyRepository` in unit tests attempted real network calls when `enableGeminiMaps` was active.
   - *Resolution:* Introduced an optional constructor parameter `bool? enableGeminiMaps` with default fallback to `false` in production. In tests, passing `enableGeminiMaps: false` routes directly to mockable OpenStreetMap/Overpass logic without network calls.

---

## 2. Testing Limitations & Mocked-Service Disclosures

To uphold academic and engineering integrity, all simulated and mocked behaviors are explicitly disclosed:

| Subsystem | Execution Method in Test Suites | Distinction from Live Production Hardware |
| :--- | :--- | :--- |
| **GPS Location Sensor** | Simulated Coordinates (`33.6844, 73.0479` Islamabad) | Native hardware GPS antenna was not activated during automated testing to ensure deterministic results. |
| **Google Maps View** | URL Scheme Intent Dispatch (`https://www.google.com/maps/...`) | Tested via `url_launcher` intent verification rather than rendering a live Google Maps SDK native view. |
| **Gemini AI Responses** | Local Deterministic Clinical Heuristics (`AiClinicalService` fallback) | Local fallback engine was used in automated tests to prevent API rate-limiting, network jitter, or non-deterministic natural language variation. |
| **DRAP Database Records** | Seeded Local Firestore Emulator Documents (`emulator-data-automation/`) | Verified against local emulated Firestore documents rather than live government DRAP web portals. |
| **Urdu Font Rendering** | Flutter Bidirectional RTL Layout + System Font Fallback | The application does not bundle a custom Jameel Noori Nastaliq TTF/OTF font file; it renders native RTL text using system font fallback (`Noto Sans Arabic`). |
| **Regulatory Scope** | Educational / Academic Simulation | Manufacturer accreditation and medicine verification workflows simulate DRAP protocols for academic demonstration purposes. |

---

## 3. Total Test Execution Summary (355 / 355 Executions)

| Suite Name | Execution Environment | Total Tests | Passed | Failed |
| :--- | :--- | :---: | :---: | :---: |
| **Combined Flutter Regression** | Windows x64 Host CPU (`flutter test`) | 330 | **330** | 0 |
| **Playwright Web Lifecycle** | Google Chrome (`npx playwright test`) | 10 | **10** | 0 |
| **Physical Android Integration**| Physical Infinix X6528 Handset (`app_e2e_test.dart`) | 15 | **15** | 0 |
| **Total Test Executions** | **All Verification Platforms** | **355** | **355** | **0** |
| **Static Code Analysis** | Full Project (`flutter analyze`) | N/A | **0 Issues** | 0 |
