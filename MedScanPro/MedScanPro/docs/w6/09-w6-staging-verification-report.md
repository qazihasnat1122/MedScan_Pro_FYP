# W6 Staging Verification & Validation Report

**Project:** MedScan Pro  
**Document:** 09-w6-staging-verification-report.md  
**Author:** QA Lead & Staging Validation Specialist  
**Status:** **STAGING READY (Configuration & Automation Prepared)**  

---

## 1. Staging Readiness vs Deployed Status

Per strict release guidelines, this report clearly distinguishes between readiness and live execution:
- **Status:** **STAGING READY**. All staging environment configurations, secrets templates, Docker builds, and synthetic test datasets are prepared and verified locally.
- **Live Staging Execution:** Pending user/owner authorization to provision live staging Google Cloud / Firebase project resources.

---

## 2. Synthetic Test Fixture Specification

Staging testing must utilize isolated synthetic records to ensure zero pollution of public directories or confusion with real pharmaceutical licenses:

```json
{
  "company": {
    "companyName": "Staging Pharma Labs Ltd",
    "registrationNumber": "DRAP-TEST-99812",
    "contactEmail": "qa-test@staging-pharma.com",
    "status": "pending"
  },
  "medicine": {
    "medicineName": "Amoxicillin 500mg TestCaps",
    "genericName": "Amoxicillin Trihydrate",
    "brandName": "TestMox",
    "referencePrice": 250.0,
    "barcode": "8960000000018",
    "status": "pending"
  },
  "batch": {
    "batchNumber": "STAGE-LOT-2026-X1",
    "manufacturingDate": "2026-01-01T00:00:00.000Z",
    "expiryDate": "2028-01-01T00:00:00.000Z",
    "status": "active"
  }
}
```

---

## 3. Staging 12-Point Smoke Test Matrix

| Check # | Test Scenario | Expected Outcome in Staging | Pre-Deployment Status |
|---|---|---|---|
| **ST-01** | Company Authentication | ID token exchanges for `__medscan_session` cookie | **READY** |
| **ST-02** | Central Admin Login | Admin credentials grant access to `/admin` dashboard | **READY** |
| **ST-03** | Company Accreditation | Admin approves pending staging company; status updates in Firestore | **READY** |
| **ST-04** | Medicine Staging & Review | Approval publishes test formulation to staging `/medicines` | **READY** |
| **ST-05** | Statutory Price Review | Approval updates `referencePrice` and logs to `/price_history` | **READY** |
| **ST-06** | Batch Activation | Batch activated into staging `/batches` with `status: 'active'` | **READY** |
| **ST-07** | Mobile Verification Lookup | Test barcode returns `MANUFACTURER_SUPPORTED` | **READY** |
| **ST-08** | Emergency Recall Execution | Batch mutated to `'recalled'`; mobile flags `SUSPICIOUS_DETECTED` | **READY** |
| **ST-09** | Public Safety Notice | Alert document created in staging `/alerts` with `level: 'CRITICAL'` | **READY** |
| **ST-10** | Tenant Isolation | Staging Company A cannot view Staging Company B records | **READY** |
| **ST-11** | CSRF Origin Guard | Mutation missing `X-Requested-With` or with spoofed origin rejected | **READY** |
| **ST-12** | Audit Trail Verification | All actions recorded in `/audit_logs`; client write denial intact | **READY** |
