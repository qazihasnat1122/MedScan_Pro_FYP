# W7-13: Local Emulator State Backup and Recovery Procedures

**Milestone:** W7 — Full Local Firebase Integration & FYP Demonstration  
**Snapshot Directory:** `emulator-data/`  
**Scripts:** `scripts/backup-medscan-local.ps1` & `scripts/restore-medscan-local.ps1`  

---

## 1. Emulator Data Persistence Strategy

By default, the Firebase Local Emulator Suite operates entirely in-memory and wipes all documents and accounts upon shutdown.
To preserve demo data across laptop reboots and presentation dry runs, MedScan Pro implements snapshot export and import:

```
[Running Emulators] ---> (scripts/backup-medscan-local.ps1) ---> [emulator-data/]
[emulator-data/]   ---> (scripts/restore-medscan-local.ps1) ---> [Running Emulators with Data]
```

---

## 2. Backup Command Execution

While emulators are running, execute:
```powershell
.\scripts\backup-medscan-local.ps1
```
Output:
```
===============================================================
 MEDSCAN PRO — BACKING UP LOCAL EMULATOR STATE
===============================================================
Exporting active emulator data to: C:\...\emulator-data
i  Found running emulator hub for project demo-medscan-local at http://127.0.0.1:4400
+  Export complete
[SUCCESS] Local emulator backup successfully created!
```

---

## 3. Restoration Procedure

To launch the system directly from a saved backup snapshot:
```powershell
.\scripts\restore-medscan-local.ps1
```
The Firebase Emulator Suite boots and immediately mounts the serialized Firestore indexes, Auth accounts, and Storage objects.
