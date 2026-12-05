# W7-05: Synthetic Demonstration Data Seed Specification

**Milestone:** W7 — Full Local Firebase Integration & FYP Demonstration  
**Script:** `web/scripts/seed-emulator.mjs`  
**Execution Time:** `< 2.5 seconds`  
**Idempotency:** 100% (safe for repeated execution)  

---

## 1. Multi-Role User Seed Accounts

All accounts are created in Firebase Authentication with custom claims and mirrored in `/users/{uid}`:

| Account Name | Email | Password | Platform Role | Company Scoping | Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Super Admin** | `superadmin@medscan.local` | `AdminPassword123!` | `super_admin` | Platform Global | Master administrative oversight |
| **Central Admin** | `admin@medscan.local` | `AdminPassword123!` | `admin` | Platform Global | DRAP regulatory officer / approver |
| **Pharma Owner** | `owner@pharma.local` | `CompanyPassword123!` | `company_user` | `comp_gs_pakistan` (`company_owner`) | GSK Managing Director |
| **Pharma Compliance** | `compliance@pharma.local` | `CompanyPassword123!` | `company_user` | `comp_gs_pakistan` (`regulatory_officer`) | GSK Regulatory & batch submitter |
| **Consumer** | `consumer@medscan.local` | `ConsumerPassword123!` | `consumer` | None (Patient) | Mobile app user & consumer |

---

## 2. Master Companies Seed

| Company ID | Legal Name | License # | Status | Owner UID |
| :--- | :--- | :--- | :--- | :--- |
| `comp_gs_pakistan` | GlaxoSmithKline Pakistan | `ML-0021-PK` | `approved` | `usr_pharma_owner` |
| `comp_getz_pharma` | Getz Pharma Pakistan | `ML-0084-PK` | `approved` | `usr_admin` |
| `comp_pending_cure` | CureMax Laboratories | `ML-0999-PK` | `pending` | `usr_pharma_owner` |

---

## 3. Master Medicines Seed (`/medicines`)

| Medicine ID | Brand Name | Generic Formula | Strength | Reference Price | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `med_panadol_500` | Panadol | Paracetamol | 500mg | PKR 3.50 | `approved` |
| `med_augmentin_625` | Augmentin | Amoxicillin + Clavulanic Acid | 625mg | PKR 28.50 | `approved` |
| `med_getryl_2mg` | Getryl | Glimepiride | 2mg | PKR 12.00 | `approved` |

---

## 4. Production & Recalled Batches Seed (`/batches`)

| Batch ID | Batch # | Medicine ID | Identifiers | Status | Note |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `batch_pan_2026_01` | `B-PAN-2026` | `med_panadol_500` | `['B-PAN-2026', '012345', 'PAN-2026-QR']` | `active` | Valid commercial lot |
| `batch_pan_recalled` | `B-RECALL-99` | `med_panadol_500` | `['B-RECALL-99', 'RECALL-99-QR']` | `recalled` | Nationwide recall |
| `batch_aug_2026_01` | `B-AUG-2026` | `med_augmentin_625` | `['B-AUG-2026', '023456', 'AUG-2026-QR']` | `active` | Valid antibiotic lot |

---

## 5. Public Safety Alerts (`/alerts`)

- **Critical Alert (`CRITICAL`)**:
  - Title: *"Urgent Recall: Panadol 500mg Batch B-RECALL-99"*
  - Message: *"DRAP and GlaxoSmithKline have issued a nationwide recall for Panadol 500mg batch B-RECALL-99 due to suspected packaging seal defect."*
  - Targets: `med_panadol_500` & `batch_pan_recalled`.
- **Informational Alert (`INFO`)**:
  - Title: *"DRAP Verification Advisory: Verify Medicine Barcodes"*
  - Message: *"Always use MedScan Pro mobile app to verify 2D DataMatrix and barcodes on pharmaceutical cartons before consumption."*
