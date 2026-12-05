# W7-09: Central Admin Portal Local Workflows Verification

**Milestone:** W7 — Full Local Firebase Integration & FYP Demonstration  
**Portal Route:** `/admin`  
**Test Account:** `admin@medscan.local` (or `superadmin@medscan.local`) / `AdminPassword123!`  

---

## 1. Scope of Central Admin Portal

The Central Admin Portal serves the Drug Regulatory Authority of Pakistan (DRAP) and platform administrators:
1. Review and approve/reject pending pharmaceutical company onboarding (`/admin/companies`).
2. Adjudicate pending medicine dossiers (`/admin/medicines`).
3. Oversee drug lot serialization and active batches (`/admin/batches`).
4. Execute immediate batch recalls and broadcast public safety warnings (`/admin/recalls`).
5. Audit trail inspection with immutable compliance logs (`/admin/audit-logs`).

---

## 2. Interactive FYP Demonstration Workflows

During demonstration to the FYP evaluation panel, the administrator can perform the following live:

### 1. Company Approval
- View `CureMax Laboratories` in `pending` status.
- Inspect manufacturing license `ML-0999-PK`.
- Click **Approve Company** -> Status updates to `approved` in Firestore emulator in real time.

### 2. Medicine Review
- View `Panadol Extra 500mg/65mg` submitted by GSK.
- Approve medicine -> Automatically published into the public `/medicines` collection.
- Instantly readable by the Flutter mobile scanner without rebuilding the app.

### 3. Emergency Batch Recall
- View batch `B-RECALL-99`.
- Execute emergency recall -> Batch status transitions to `recalled`.
- Broadcast emergency public safety alert to `/alerts`.
- Flutter mobile app scanning this batch immediately triggers the red **COUNTERFEIT / SUSPICIOUS / RECALLED** screen!
