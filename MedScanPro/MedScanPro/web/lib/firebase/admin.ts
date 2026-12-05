/**
 * Firebase ADMIN SDK initialisation.
 * SERVER-ONLY — only import in:
 *   - API Route handlers (app/api/*\/route.ts)
 *   - Server Components (async components without 'use client')
 *   - middleware.ts
 *   - lib/auth/session.ts
 *
 * This module will throw at runtime if accidentally bundled on the client
 * because firebase-admin is listed in next.config.ts serverExternalPackages.
 */
import * as admin from 'firebase-admin';
import { type App, getApps, initializeApp, cert } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { getStorage, type Storage } from 'firebase-admin/storage';

function initAdmin(): App {
  if (getApps().length > 0) {
    return getApps()[0]!;
  }

  const isEmulator = Boolean(
    process.env['FIRESTORE_EMULATOR_HOST'] ||
    process.env['FIREBASE_AUTH_EMULATOR_HOST'] ||
    process.env['FIREBASE_PROJECT_ID']?.startsWith('demo-') ||
    process.env['FIREBASE_ADMIN_PROJECT_ID']?.startsWith('demo-') ||
    process.env['USE_FIREBASE_EMULATOR'] === 'true' ||
    (process.env['NODE_ENV'] !== 'production' && !process.env['FIREBASE_PRIVATE_KEY'] && !process.env['FIREBASE_ADMIN_PRIVATE_KEY'])
  );

  if (isEmulator) {
    const demoProjectId =
      process.env['FIREBASE_PROJECT_ID'] ||
      process.env['FIREBASE_ADMIN_PROJECT_ID'] ||
      'demo-medscan-local';

    if (!process.env['FIRESTORE_EMULATOR_HOST']) process.env['FIRESTORE_EMULATOR_HOST'] = '127.0.0.1:8085';
    if (!process.env['FIREBASE_AUTH_EMULATOR_HOST']) process.env['FIREBASE_AUTH_EMULATOR_HOST'] = '127.0.0.1:9099';
    if (!process.env['FIREBASE_STORAGE_EMULATOR_HOST']) process.env['FIREBASE_STORAGE_EMULATOR_HOST'] = '127.0.0.1:9199';
    if (!process.env['GCLOUD_PROJECT']) process.env['GCLOUD_PROJECT'] = demoProjectId;

    return initializeApp({
      projectId: demoProjectId,
    });
  }

  const credentialJson = process.env['FIREBASE_ADMIN_CREDENTIAL_JSON'];

  if (credentialJson) {
    const serviceAccount = JSON.parse(credentialJson) as admin.ServiceAccount;
    return initializeApp({ credential: cert(serviceAccount) });
  }

  // Fallback: individual env vars (supports both FIREBASE_ADMIN_* and FIREBASE_*)
  const projectId = process.env['FIREBASE_ADMIN_PROJECT_ID'] || process.env['FIREBASE_PROJECT_ID'];
  const clientEmail = process.env['FIREBASE_ADMIN_CLIENT_EMAIL'] || process.env['FIREBASE_CLIENT_EMAIL'];
  const privateKey = (process.env['FIREBASE_ADMIN_PRIVATE_KEY'] || process.env['FIREBASE_PRIVATE_KEY'])?.replace(/\\n/g, '\n');

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      '[firebase-admin] Missing credentials. Set FIREBASE_ADMIN_CREDENTIAL_JSON ' +
        'or FIREBASE_ADMIN_PROJECT_ID (or FIREBASE_PROJECT_ID) + FIREBASE_ADMIN_CLIENT_EMAIL + FIREBASE_ADMIN_PRIVATE_KEY.'
    );
  }

  return initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
  });
}

export function getAdminAuth(): Auth {
  return getAuth(initAdmin());
}

export function getAdminFirestore(): Firestore {
  const db = getFirestore(initAdmin());
  try {
    db.settings({ ignoreUndefinedProperties: true });
  } catch {
    // Settings can only be applied once per Firestore instance
  }
  return db;
}

export function getAdminStorage(): Storage {
  return getStorage(initAdmin());
}
