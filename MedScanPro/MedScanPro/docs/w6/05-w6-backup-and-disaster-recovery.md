# W6 Backup, Disaster Recovery & Business Continuity Plan

**Project:** MedScan Pro  
**Document:** 05-w6-backup-and-disaster-recovery.md  
**Author:** Disaster Recovery Lead & Cloud Operations Engineer  
**Status:** SPECIFIED & AUTOMATED  

---

## 1. Recovery Objectives (RPO & RTO)

| Metric | Target | Technical Mechanism |
|---|---|---|
| **Recovery Point Objective (RPO)** | **â‰¤ 24 Hours** (Standard Snapshot)<br>**â‰¤ 5 Minutes** (With Firestore PITR Enabled) | Daily automated `gcloud firestore export` scheduled at 02:00 UTC + Cloud Firestore 7-Day Point-in-Time Recovery. |
| **Recovery Time Objective (RTO)** | **â‰¤ 45 Minutes** | Automated bucket restore into a new or designated Firestore database instance using `gcloud firestore import`. |

---

## 2. Backup Architecture & Automation

### A. Collections in Scope
The daily backup job captures all critical regulatory collections:
1. `/companies` & subcollections (`/members`)
2. `/medicine_submissions`
3. `/medicines` (Official Master Catalog)
4. `/price_submissions` & `/medicines/{id}/price_history`
5. `/batch_submissions` & `/batches` (Active Verification Lots)
6. `/recall_requests`
7. `/alerts` (Public Safety Notices)
8. `/audit_logs` (Tamper-Resistant Regulatory History)

### B. Automated Cloud Scheduler & Export Job
Backup execution is triggered via Google Cloud Scheduler executing an authenticated export job:
```bash
gcloud firestore export gs://medscan-pro-backups/exports/$(date +%Y-%m-%d-%H%M) \
  --project=medscan-pro-prod \
  --collection-ids='companies','medicine_submissions','medicines','price_submissions','batch_submissions','batches','recall_requests','alerts','audit_logs'
```

### C. Backup Storage & Retention Policy
- Backups reside in an isolated, multi-region Google Cloud Storage bucket (`gs://[PROJECT_ID]-backups`).
- **Object Lifecycle Rule:** Backups are retained in standard storage for 30 days, transitioned to Nearline for 60 days, and automatically expired after 90 days.
- **Bucket Lock (WORM):** Backup objects are configured with Object Retention Locks to prevent malicious tampering or accidental deletion.

---

## 3. Disaster Restoration Runbook

### Step 1: Pre-Restoration Safety Check
1. **Never restore directly over an active production database without prior isolation.**
2. Provision or target an isolated restoration environment (e.g. `medscan-pro-staging` or emergency recovery instance).

### Step 2: Database Restoration Command
```bash
# Locate latest verified export URI
EXPORT_URI="gs://medscan-pro-backups/exports/2026-11-14-0200"

# Import into target environment
gcloud firestore import $EXPORT_URI --project=medscan-pro-staging
```

### Step 3: Post-Restoration Verification
1. Run [web/scripts/validate-data-compatibility.mjs](file:///c:/Users/Nouman/Documents/fINAL%20dOCUMENTS/Sehut%20Scan%20App/MedScan_Pro_FYP/MedScanPro/MedScanPro/web/scripts/validate-data-compatibility.mjs) to verify zero schema corruptions.
2. Run automated regression suite (`npm test`).
3. Verify public verification lookups on mobile verification endpoints.
