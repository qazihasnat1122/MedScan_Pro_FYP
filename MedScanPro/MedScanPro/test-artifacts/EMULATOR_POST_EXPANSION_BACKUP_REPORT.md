# MedScan Pro — Local Firebase Emulator Backup Report (Post-100-Medicine Expansion)

**Step:** Step 69 — Complete Local Firebase Emulator Backup  
**Firebase Project ID:** `demo-medscan-local`  
**Host / Ports:** Auth (`9099`), Firestore (`8085`), Storage (`9199`), Emulator Hub (`4400`), UI (`4000`)  
**Date:** November 16, 2026  
**Status:** SUCCESS (100% Verified)  

---

## 1. Executive Summary

A complete, verified, non-destructive backup was created for the active local Firebase Emulator Suite state following the 100-medicine database expansion. The backup incorporates:
1. **Native Firebase Emulator Suite Export**: Full binary and schema export of Firestore, Firebase Authentication, and Cloud Storage compatible with `firebase emulators:start --import`.
2. **Comprehensive REST JSON Snapshot**: Formatted, human-readable JSON files for all Firestore collections with full field definitions.
3. **SHA-256 Cryptographic Checksums & Manifest**: Byte counts and hashes for all 13 constituent backup files.

All operations were strictly local; production Firebase (`medscan-bed48`) was never accessed, and zero records were modified or deleted in the running emulator.

---

## 2. Backup Location & Structure

**Root Backup Directory:**  
`test-artifacts/backups/post_100_med_expansion_20261116/`

```text
post_100_med_expansion_20261116/
├── checksums.sha256                    # SHA-256 hashes of all 13 constituent files
├── manifest.json                       # Backup metadata and validation manifest
├── json_snapshot/                      # Human-readable REST JSON collections dump
│   ├── medicines.json                  # Exactly 100 medicine documents
│   ├── batches.json                    # Exactly 24 manufacturer vault batch documents
│   ├── companies.json                  # Exactly 3 manufacturer company documents
│   ├── users.json                      # Exactly 6 application user profile documents
│   ├── scanEvents.json                 # Exactly 21 scan security audit event documents
│   └── verificationRecords.json        # Exactly 21 user scan history documents
└── native_emulator_export/             # Firebase CLI native importable export
    ├── firebase-export-metadata.json   # Export manifest for Firebase Emulator Suite
    ├── auth_export/
    │   ├── accounts.json               # Native Auth emulator credentials & UIDs
    │   └── config.json                 # Auth emulator configuration
    ├── firestore_export/
    │   ├── firestore_export.overall_export_metadata
    │   └── all_namespaces/all_kinds/
    │       ├── all_namespaces_all_kinds.export_metadata
    │       └── output-0                # Binary leveldb dump of all 100 medicines & batches
    └── storage_export/
        ├── buckets.json                # Storage bucket metadata
        ├── blobs/
        └── metadata/
```

---

## 3. Pre- and Post-Backup Inventory

| Collection / Service | Pre-Backup Live Count | Backup File Count | Post-Backup Live Count | Status |
| :--- | :---: | :---: | :---: | :---: |
| **Medicines (`medicines`)** | **100** | **100** | **100** | Preserved |
| **Batches (`batches`)** | **24** | **24** | **24** | Preserved |
| **Companies (`companies`)** | **3** | **3** | **3** | Preserved |
| **User Profiles (`users`)** | **6** | **6** | **6** | Preserved |
| **Scan Events (`scanEvents`)** | **21** | **21** | **21** | Preserved |
| **Verification Records (`verificationRecords`)** | **21** | **21** | **21** | Preserved |
| **Auth Accounts (`auth_export`)** | Active | Exported | Active | Preserved |
| **Storage Buckets (`storage_export`)** | Active | Exported | Active | Preserved |

---

## 4. SHA-256 Integrity Verification

All 13 constituent files were cryptographically hashed with SHA-256:

| File Path | Size (Bytes) | SHA-256 Checksum |
| :--- | :---: | :--- |
| `json_snapshot/batches.json` | 29,942 | `63b6282491d57e1077e73975eb6b98f41499bbf618d8fe4ab5afcbe51092c11b` |
| `json_snapshot/companies.json` | 3,601 | `64a8b623c993df998cddc062f07bf249328ac2ddf59ec2e51441bf4318dab29f` |
| `json_snapshot/medicines.json` | 200,696 | `298bef3ddc3f638d92c765aad015bdaabd16711d35f2fc415fea8525a3c6e090` |
| `json_snapshot/scanEvents.json` | 40,782 | `a09d38bc9ad8448a8a2ff0fbfcd9fe20b1eda73673d3d57a5d925f58e3607e0a` |
| `json_snapshot/users.json` | 4,511 | `d5a84a612d176466fe16fd71bd7df5978bf0cb8982e862b4cd0220c894f8f771` |
| `json_snapshot/verificationRecords.json` | 37,175 | `0827a2ddb9e76f313d8261fb5dd8b160f524416cc904af754784e3874420eca8` |
| `native_emulator_export/firebase-export-metadata.json` | 330 | `aecfeb030b7d014ad82c14b95923d9cee97b9648d3f691069f042ac13e09194f` |
| `native_emulator_export/auth_export/accounts.json` | 3,810 | `90bdbfa125bf1177ef65ae37a18a2c5b418ee395ae69f79bafe162a0ae62623f` |
| `native_emulator_export/auth_export/config.json` | 99 | `a06ad971dd56d46b5975ab34f3308384ff3231d81c70b82b7099fb9b3d312ca8` |
| `native_emulator_export/firestore_export/firestore_export.overall_export_metadata` | 96 | `f40963f64deff9aae4798cbde1c405f514881d6674abdd4acbb18e0477b276dc` |
| `native_emulator_export/firestore_export/all_namespaces/all_kinds/all_namespaces_all_kinds.export_metadata` | 52 | `d58d16aaf506c58481cac8bbf3a23cb9520d08399cb33925c625eb7f59b33a4e` |
| `native_emulator_export/firestore_export/all_namespaces/all_kinds/output-0` | 44,982 | `ff95d1099698a59599885421df67e157a75646ca88f443c11fbe7d5621f44002` |
| `native_emulator_export/storage_export/buckets.json` | 79 | `643587932621abdf1395ebf084cff439d5afac54c1c8ccbf64310559fe9bf033` |

---

## 5. Future Restoration Procedures (Documented Only — NOT Executed)

### Option A: Native Firebase Emulator Restore (Recommended)
To start Firebase Emulators in a fresh terminal session pre-loaded with this exact 100-medicine state:

```powershell
# From project root: MedScan_Pro_FYP\MedScanPro\MedScanPro
firebase emulators:start --only auth,firestore,storage --import test-artifacts/backups/post_100_med_expansion_20261116/native_emulator_export --project demo-medscan-local
```

Or using the repository startup helper:
```powershell
.\scripts\restore-medscan-local.ps1
```
*(Note: To use the script directly, copy the contents of `post_100_med_expansion_20261116/native_emulator_export/` into `emulator-data/`)*.

### Option B: REST JSON Re-Import (Selective / Programmatic)
The JSON files in `json_snapshot/` represent raw Firestore documents. They cannot be passed directly to `firebase emulators:start --import` (which requires the binary LevelDB export in `native_emulator_export`), but can be selectively uploaded into any running Firestore emulator instance via standard REST API or Python client.
