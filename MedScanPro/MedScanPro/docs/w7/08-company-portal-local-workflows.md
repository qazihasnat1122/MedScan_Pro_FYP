# W7-08: Company Portal Local Workflows Verification

**Milestone:** W7 — Full Local Firebase Integration & FYP Demonstration  
**Portal Route:** `/company`  
**Test Account:** `owner@pharma.local` / `CompanyPassword123!` (or `compliance@pharma.local`)  

---

## 1. Scope of Company Portal

The Pharmaceutical Company Portal gives pharmaceutical manufacturers a secure portal to:
1. Manage their company profile and regulatory license details.
2. Submit new drug registration dossiers (`/company/medicines/new`).
3. Submit batch production lots with 2D serialization codes (`/company/batches/new`).
4. Propose maximum retail prices (MRP) with justification (`/company/prices/new`).
5. Initiate emergency batch recall requests with safety reasons (`/company/safety/recalls/new`).

---

## 2. End-to-End Workflow Execution Against Local Emulators

```mermaid
sequenceDiagram
    autonumber
    actor Pharma as Pharma Compliance Officer
    participant Web as Company Portal (/company)
    participant EmuFS as Firestore Emulator (Port 8085)
    actor Admin as DRAP Central Admin
    participant AdminWeb as Admin Portal (/admin)

    Pharma->>Web: Submit New Medicine "Panadol Extra"
    Web->>EmuFS: Create doc in /medicine_submissions { status: 'pending' }
    Admin->>AdminWeb: Inspect Pending Submissions
    AdminWeb->>EmuFS: Read /medicine_submissions
    Admin->>AdminWeb: Click "Approve & Publish"
    AdminWeb->>EmuFS: Update submission { status: 'approved' }
    AdminWeb->>EmuFS: Create doc in /medicines { id: 'med_panadol_extra' }
    AdminWeb->>EmuFS: Write /audit_logs { action: 'MEDICINE_APPROVED' }
    Pharma->>Web: Refresh Catalog -> Medicine Published!
```

---

## 3. Verification Evidence

- Company portal routes verified:
  - `/company/dashboard`: Live stats of approved medicines, active batches, and pending submissions.
  - `/company/medicines`: Shows Panadol 500mg and Augmentin 625mg.
  - `/company/batches`: Lists active lot `B-PAN-2026` and recalled lot `B-RECALL-99`.
  - `/company/team`: Displays company owner and regulatory officer memberships.
- Multi-tenant tenant scoping enforced: Submissions automatically bind `companyId: 'comp_gs_pakistan'`.
