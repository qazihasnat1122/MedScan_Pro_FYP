# W6 Deployment & Rollback Runbook

**Project:** MedScan Pro  
**Document:** 07-w6-deployment-and-rollback-runbook.md  
**Author:** Release Operations Lead & DevSecOps Engineer  
**Status:** SPECIFIED & READY  

---

## 1. Staging Deployment Procedure

### Prerequisites
1. All automated tests passing (`npm test` -> 49/49).
2. Clean TypeScript validation (`npm run type-check`).
3. Staging Google Cloud credentials configured.

### Step-by-Step Deployment
```bash
# 1. Build and tag the Docker container image
docker build -t gcr.io/medscan-pro-staging/medscan-pro-web:v1.0.0-rc1 ./web

# 2. Push container to Google Artifact Registry
docker push gcr.io/medscan-pro-staging/medscan-pro-web:v1.0.0-rc1

# 3. Deploy to Google Cloud Run (Staging)
gcloud run deploy medscan-pro-web-staging \
  --image=gcr.io/medscan-pro-staging/medscan-pro-web:v1.0.0-rc1 \
  --project=medscan-pro-staging \
  --region=europe-west1 \
  --platform=managed \
  --allow-unauthenticated \
  --set-env-vars=NODE_ENV=staging,ALLOWED_ORIGINS=https://staging.medscanpro.gov.pk \
  --set-secrets=FIREBASE_PRIVATE_KEY=medscan-staging-sa-key:latest,SESSION_COOKIE_SECRET=medscan-staging-session-secret:latest

# 4. Deploy Staging Firestore Rules and Indexes
firebase deploy --only firestore:rules,firestore:indexes,storage --project=medscan-pro-staging
```

---

## 2. Production Deployment Gating & Execution

> [!CAUTION]
> **Production deployment must NOT be performed automatically from commit triggers. A formal approval gate is mandatory.**

### Production Gating Criteria:
1. Staging smoke tests passed with synthetic data.
2. Zero P1/P2 vulnerabilities reported in security scans.
3. Formal release authorization from Project Lead / DRAP authorities.

### Production Execution:
```bash
# Deploy to Google Cloud Run (Production) with zero traffic allocation initially
gcloud run deploy medscan-pro-web-prod \
  --image=gcr.io/medscan-pro-prod/medscan-pro-web:v1.0.0 \
  --project=medscan-pro-prod \
  --region=europe-west1 \
  --no-traffic

# Run healthcheck on the new revision
REVISION_URL=$(gcloud run revisions describe [NEW_REVISION] --format='value(status.url)')
curl -f "$REVISION_URL/api/health"

# Shift 100% traffic upon verification
gcloud run services update-traffic medscan-pro-web-prod --to-latest
```

---

## 3. Emergency Rollback Runbook

If a critical fault, regression, or data corruption is detected post-deployment:

### A. Instant Traffic Rollback (< 60 Seconds)
Google Cloud Run maintains immutable revisions. Traffic can be rolled back instantly to the prior known-good revision:
```bash
# List revisions to find previous stable tag
gcloud run revisions list --service=medscan-pro-web-prod --project=medscan-pro-prod

# Route 100% traffic immediately to previous revision
gcloud run services update-traffic medscan-pro-web-prod --to-revisions=[PREVIOUS_STABLE_REVISION]=100
```

### B. Firestore Rules Rollback
If a rules deployment blocked mobile clients:
```bash
git checkout [PREVIOUS_STABLE_COMMIT] -- firestore.rules
firebase deploy --only firestore:rules --project=medscan-pro-prod
```

### C. Post-Rollback Validation Checklist
1. `/api/health` returns HTTP 200 with `status: 'healthy'`.
2. Company login and Admin dashboard render correctly.
3. Mobile medicine verification query returns valid reference records.
4. Issue incident post-mortem in compliance logs.
