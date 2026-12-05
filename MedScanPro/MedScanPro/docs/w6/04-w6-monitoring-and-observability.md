# W6 Monitoring, Observability & Structured Logging Specification

**Project:** MedScan Pro  
**Document:** 04-w6-monitoring-and-observability.md  
**Author:** Site Reliability Engineer & Cloud Operations Architect  
**Status:** SPECIFIED & CONFIGURED  

---

## 1. Observability Architecture

MedScan Pro utilizes a unified observability architecture based on Google Cloud Logging and Cloud Monitoring:

```
[ Next.js Web Application (Cloud Run) ]
      │
      ├─► Readiness / Liveness Probe ────► /api/health (HTTP 200)
      │
      ├─► Structured JSON stdout ───────► Google Cloud Logging
      │                                       │
      │                                       ├─► Error Reporting (Aggregated Traces)
      │                                       └─► Metric Filters (5xx Rates, Auth Failures)
      │
      └─► Cloud Firestore Latencies ────► Cloud Monitoring Dashboards
```

---

## 2. Structured Logging Schema

All server-side logs emitted by API route handlers and backend services are formatted as single-line JSON objects to enable automated indexing in Cloud Logging:

```json
{
  "timestamp": "2026-11-14T13:46:00.000Z",
  "severity": "INFO",
  "service": "medscan-pro-web",
  "environment": "production",
  "correlationId": "req_9981240182",
  "method": "PATCH",
  "path": "/api/admin/medicines/submissions",
  "status": 200,
  "durationMs": 42,
  "actorUid": "admin_usr_001",
  "companyId": "comp_ferozsons",
  "message": "Medicine submission approved and published to /medicines"
}
```

### Strict PII & Credential Redaction Policy
The logging pipeline strictly forbids printing:
1. `__medscan_session` or session cookie headers.
2. Firebase private keys or service account credentials.
3. Raw patient identity information from verification logs.
4. Passwords, auth tokens, or cryptographic hashes.

---

## 3. Production Alerting Policies

| Alert Policy Name | Trigger Condition | Notification Channel | Severity |
|---|---|---|---|
| **High API Error Rate** | 5xx error responses > 2% of total traffic over a 5-minute rolling window | PagerDuty / SRE On-Call Webhook | **P1 — Critical** |
| **Recall Execution Failure** | Any error during `executeRecall()` in `alert-recall.service.ts` | Immediate SMS & PagerDuty | **P1 — Critical** |
| **Health Probe Failure** | `/api/health` returns non-200 or times out for 3 consecutive probes | Automatic Cloud Run instance restart | **P2 — High** |
| **Brute Force Auth Spike** | > 10 failed login attempts from a single IP within 60 seconds | Security Operations Center (SOC) Alert | **P3 — Warning** |
