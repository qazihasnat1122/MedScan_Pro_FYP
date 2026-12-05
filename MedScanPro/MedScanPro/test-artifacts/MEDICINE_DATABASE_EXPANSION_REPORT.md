# MedScan Pro — 100-Medicine Database Expansion Report

**Project:** MedScan Pro Final Year Project (FYP)  
**Environment:** Local Firebase Emulator (`demo-medscan-local`)  
**Date:** November 16, 2026  
**Status:** COMPLETE & VERIFIED  

---

## 1. Executive Summary

This report documents the end-to-end controlled expansion of the MedScan Pro local medicine catalog from the baseline **21 approved demo medicines** to exactly **100 total high-quality medicine records**. The expansion was executed following strict clinical and database safety boundaries without touching production Firebase (`medscan-bed48`), preserving all 21 pre-existing medicines, 24 manufacturer batches, and historical scan records bit-for-bit.

---

## 2. Before / After Inventory Audit

| Parameter | Baseline (Pre-Expansion) | Post-Expansion Final | Net Change | Status |
| :--- | :---: | :---: | :---: | :---: |
| **Total Medicines (`medicines`)** | **21** | **100** | **+79** | Verified |
| **Verified Registry Medicines** | 21 | 21 | 0 | Preserved |
| **Reference Catalog Medicines** | 0 | 79 | +79 | Added |
| **Total Batches (`batches`)** | **24** | **24** | **0** | Preserved |
| **QR-Verifiable Scenarios** | 25 | 25 | 0 | Preserved |
| **Unique Active Generic Ingredients** | 19 | 30 | +11 | Expanded |
| **Companies (`companies`)** | 3 | 3 | 0 | Preserved |
| **Registered Users (`users`)** | 6 | 6 | 0 | Preserved |
| **Telemetry Events (`scanEvents`)** | 16 | 16 | 0 | Preserved |
| **User History (`verificationRecords`)** | 16 | 16 | 0 | Preserved |

---

## 3. Therapeutic & Ingredient Coverage Breakdown

The final catalog of 100 medicines spans **30 distinct active ingredient / salt combinations** across 7 primary therapeutic categories:

### 1. Analgesics, Antipyretics & NSAIDs (17 records)
- **Paracetamol (500mg):** Panadol 500mg, Calpol 500mg, Febrol 500mg, Disprol 500mg
- **Paracetamol + Caffeine:** Panadol Extra 500mg/65mg
- **Ibuprofen (200mg, 400mg):** Brufen 400mg, Profen 400mg, Artofen 400mg, Brufen 200mg
- **Diclofenac Sodium (50mg):** Voltral 50mg, Dicloran 50mg, Dianic 50mg
- **Diclofenac Potassium (50mg):** Caflam 50mg
- **Mefenamic Acid (500mg):** Ponstan 500mg, Ponstan Forte 500mg, Mefnac 500mg
- **Aspirin / Acetylsalicylic Acid (75mg, 300mg):** Disprin 300mg, Loprin 75mg, Ascard 75mg

### 2. Gastrointestinal Agents (14 records)
- **Omeprazole (20mg, 40mg):** Risek 20mg, Risek 40mg, Omez 20mg, Omega 20mg
- **Esomeprazole (20mg, 40mg):** Nexum 40mg, Nexum 20mg, Esita 40mg, Eso 40mg
- **Domperidone (10mg, 5mg/5ml):** Motilium 10mg, Motidon 10mg, Vomidon 10mg, Motilium Suspension
- **Famotidine (20mg, 40mg):** Famopsin 40mg, Famocid 20mg, Famotidine 20mg BP

### 3. Antibiotics & Anti-Infectives (19 records)
- **Co-Amoxiclav (Amoxicillin + Clavulanic Acid):** Augmentin 625mg, Curam 625mg, Augmentin 1g, Klavox 625mg
- **Azithromycin (250mg, 500mg):** Azomax 500mg, Zithrokan 500mg, Azitma 500mg, Azomax 250mg
- **Ciprofloxacin (250mg, 500mg):** Cipro 500mg, Ciproxin 500mg, Novidat 500mg, Ciproxin 250mg
- **Metronidazole (200mg, 400mg):** Flagyl 400mg, Flagyl 200mg, Metrozine 400mg
- **Metronidazole + Diloxanide Furoate:** Entamizole Tablets
- **Cefixime (400mg):** Cefspan 400mg, Maxima 400mg, Caricef 400mg
- **Levofloxacin (500mg):** Leflox 500mg, Cravit 500mg, Levoxin 500mg

### 4. Cardiovascular & Antihypertensive (19 records)
- **Amlodipine Besylate (5mg, 10mg):** Norvasc 5mg, Norvasc 10mg, Amlocard 5mg, Lodipin 5mg
- **Bisoprolol Fumarate (2.5mg, 5mg, 10mg):** Concor 5mg, Concor 2.5mg, Concor 10mg, Bisotab 5mg
- **Losartan Potassium (50mg, 100mg):** Cozaar 50mg, Cozaar 100mg, Eziday 50mg, Sortan 50mg
- **Atorvastatin Calcium (10mg, 20mg):** Lipitor 20mg, Lipitor 10mg, Atorva 20mg, Lipirex 20mg
- **Rosuvastatin Calcium (10mg):** X-Plat 10mg, Rovista 10mg, Crestor 10mg

### 5. Endocrine & Antidiabetic (11 records)
- **Metformin HCl (500mg, 850mg, 1000mg):** Glucophage 500mg, Glucophage 850mg, Glucophage XR 1000mg, Neodipar 500mg
- **Glimepiride (1mg, 2mg, 3mg):** Getryl 2mg, Getryl 1mg, Getryl 3mg, Amaryl 2mg, Evopride 2mg
- **Sitagliptin Phosphate (100mg):** Januvia 100mg, Sitaglu 100mg, Zita 100mg

### 6. Respiratory & Bronchodilators (5 records)
- **Salbutamol (2mg, 4mg, 2mg/5ml):** Ventolin 4mg, Ventolin 2mg, Ventolin Syrup, Asthalin 4mg, Asmasal 4mg

### 7. Allergy & Antihistamines (8 records)
- **Cetirizine Dihydrochloride (10mg, 5mg/5ml):** Zyrtec 10mg, Rigix 10mg, Cetriz 10mg, Zyrtec Oral Solution
- **Montelukast Sodium (10mg):** Myteka 10mg, Montiget 10mg, Romilast 10mg
- **Fexofenadine HCl (120mg):** Telfast 120mg

---

## 4. Controlled Import Execution & Backup Verification

1. **Pre-Import Backup Location:**  
   `test-artifacts/backups/pre_100_med_expansion_20261116/`  
   Contains complete JSON snapshots of all 6 collections, verified for byte count and schema integrity.

2. **Import Protocol:**
   - Create-only POST operations to local emulator REST API (`127.0.0.1:8085`).
   - Idempotency verified: re-running skipped 100% of the 79 records with 0 collisions.
   - Batch count strictly frozen at 24: no QR batches were created for new reference medicines.

3. **Provenance Attribution:**
   - The 21 original demo medicines retain `isVerifiedRegistry: true`, rendering the **`Verified Registry`** (Blue `#2563EB`) badge.
   - The 79 expansion catalog medicines have `isVerifiedRegistry: false` and `catalogType: "reference_catalog"`, rendering the **`Reference Formulary`** (Purple `#7C3AED`) badge.
