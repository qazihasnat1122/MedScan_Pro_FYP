# W7-07: Session Authentication & Emulator Wiring

**Milestone:** W7 — Full Local Firebase Integration & FYP Demonstration  
**Authentication Standard:** Server-side HttpOnly session cookies (`__medscan_session`)  
**Auth Host:** `127.0.0.1:9099`  

---

## 1. Local Session Cookie Flow

```mermaid
sequenceDiagram
    autonumber
    actor User as Browser / User
    participant Client as Next.js Client (lib/firebase/client.ts)
    participant AuthEmu as Firebase Auth Emulator (Port 9099)
    participant Route as Server Route (/api/auth/session)
    participant AdminSDK as Firebase Admin SDK (lib/firebase/admin.ts)

    User->>Client: Submit Login (Email + Password)
    Client->>AuthEmu: signInWithEmailAndPassword()
    AuthEmu-->>Client: UserCredential + ID Token (JWT)
    Client->>Route: POST /api/auth/session { idToken } (with X-Requested-With)
    Route->>AdminSDK: createSessionCookie(idToken, { expiresIn: 5 days })
    AdminSDK->>AuthEmu: Verify Token & Generate Session Cookie
    AuthEmu-->>AdminSDK: Raw Session Cookie String
    AdminSDK->>Route: Set-Cookie: __medscan_session (HttpOnly, Strict)
    Route-->>Client: 200 OK { success: true }
    Client->>User: Redirect to /admin or /company dashboard
```

---

## 2. Emulator Wiring Implementation

### Client-Side (`web/lib/firebase/client.ts`)
```typescript
if (useEmulator && !emulatorInitialized && typeof window !== 'undefined') {
  const emulatorHost = process.env['NEXT_PUBLIC_FIREBASE_EMULATOR_HOST'] || 'localhost';
  const firestorePort = Number(process.env['NEXT_PUBLIC_FIRESTORE_EMULATOR_PORT']) || 8085;

  const auth = getAuth(app);
  connectAuthEmulator(auth, `http://${emulatorHost}:9099`, { disableWarnings: true });

  const firestore = getFirestore(app);
  connectFirestoreEmulator(firestore, emulatorHost, firestorePort);

  const storage = getStorage(app);
  connectStorageEmulator(storage, emulatorHost, 9199);
}
```

### Server-Side (`web/lib/firebase/admin.ts`)
```typescript
if (isEmulator) {
  process.env['FIREBASE_AUTH_EMULATOR_HOST'] = process.env['FIREBASE_AUTH_EMULATOR_HOST'] || '127.0.0.1:9099';
  process.env['FIRESTORE_EMULATOR_HOST'] = process.env['FIRESTORE_EMULATOR_HOST'] || '127.0.0.1:8085';
  process.env['FIREBASE_STORAGE_EMULATOR_HOST'] = process.env['FIREBASE_STORAGE_EMULATOR_HOST'] || '127.0.0.1:9199';
  
  adminApp = admin.initializeApp({
    projectId: process.env['GCLOUD_PROJECT'] || 'demo-medscan-local',
  });
}
```
This guarantees no private key file is required when running locally, enabling instant out-of-the-box demonstration.
