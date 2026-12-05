# W7-06: Security Rules Local Adaptation & Enforcement

**Milestone:** W7 — Full Local Firebase Integration & FYP Demonstration  
**Rules Engine:** Firestore Rules Emulator + Storage Rules Emulator  
**Safety Invariant:** Local emulator evaluates the exact same production security rules without bypass.

---

## 1. Zero Bypass Principle

A common flaw in FYP demonstrations is disabling security rules (`allow read, write: if true;`).
In MedScan Pro:
- `firestore.rules` and `storage.rules` are loaded directly by the Firebase Emulator.
- Every client-side read, query, and write is evaluated against real RBAC rules and tenant isolation checks.
- Writes from server actions use the Firebase Admin SDK, which bypasses client rules legally via elevated service context, matching production architecture.

---

## 2. Key Rule Enforcement in Local Emulators

### Multi-Tenant Company Scoping
```javascript
// Path: companies/{companyId}/...
match /companies/{companyId} {
  allow read: if isAuthenticated();
  allow update: if isCompanyAdmin(companyId) || isPlatformAdmin();
  
  match /members/{memberId} {
    allow read: if isCompanyMember(companyId) || isPlatformAdmin();
    allow write: if isCompanyOwner(companyId) || isPlatformAdmin();
  }
}
```

### Public Consumer Read Access to Verified Catalog
```javascript
match /medicines/{medicineId} {
  allow read: if true; // Public access for patient mobile scanning
  allow write: if isPlatformAdmin(); // Only admin approval publishes
}

match /batches/{batchId} {
  allow read: if true; // Public verification for consumers
  allow write: if isPlatformAdmin(); // Batch activation published by DRAP
}

match /alerts/{alertId} {
  allow read: if true; // Public consumer alerts
  allow write: if isPlatformAdmin();
}
```

---

## 3. Storage Security Rules

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /medicine_images/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /compliance_docs/{companyId}/{allPaths=**} {
      allow read, write: if request.auth != null && 
        (request.auth.token.companyId == companyId || request.auth.token.platformRole in ['admin', 'super_admin']);
    }
  }
}
```
All rules run locally in `cloud-storage-rules-runtime-v1.1.3.jar`.
