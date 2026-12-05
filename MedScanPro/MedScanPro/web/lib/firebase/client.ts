/**
 * Firebase CLIENT SDK initialisation.
 * Safe to import in browser code and Client Components.
 * Never import firebase-admin here.
 */
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, type Auth } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, type Firestore } from 'firebase/firestore';
import { getStorage, connectStorageEmulator, type FirebaseStorage } from 'firebase/storage';

const projectId = process.env['NEXT_PUBLIC_FIREBASE_PROJECT_ID'] || 'demo-medscan-local';

const firebaseConfig = {
  apiKey: process.env['NEXT_PUBLIC_FIREBASE_API_KEY'] || 'fake-api-key-for-local-emulator',
  authDomain: process.env['NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN'] || `${projectId}.firebaseapp.com`,
  projectId: projectId,
  storageBucket: process.env['NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET'] || `${projectId}.firebasestorage.app`,
  messagingSenderId: process.env['NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID'] || '000000000000',
  appId: process.env['NEXT_PUBLIC_FIREBASE_APP_ID'] || '1:000000000000:web:abcdef',
} as const;

let emulatorInitialized = false;

// Singleton — safe to call from multiple modules
function getFirebaseApp(): FirebaseApp {
  const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

  const useEmulator =
    process.env['NEXT_PUBLIC_USE_FIREBASE_EMULATOR'] === 'true' ||
    projectId.startsWith('demo-') ||
    (!process.env['NEXT_PUBLIC_FIREBASE_PROJECT_ID'] && process.env['NODE_ENV'] !== 'production');

  if (useEmulator && !emulatorInitialized && typeof window !== 'undefined') {
    const emulatorHost = window.location.hostname || process.env['NEXT_PUBLIC_FIREBASE_EMULATOR_HOST'] || '127.0.0.1';
    try {
      const auth = getAuth(app);
      const authPort = Number(process.env['NEXT_PUBLIC_AUTH_EMULATOR_PORT']) || 9099;
      connectAuthEmulator(auth, `http://${emulatorHost}:${authPort}`, { disableWarnings: true });

      const firestore = getFirestore(app);
      const firestorePort = Number(process.env['NEXT_PUBLIC_FIRESTORE_EMULATOR_PORT']) || 8085;
      connectFirestoreEmulator(firestore, emulatorHost, firestorePort);

      const storage = getStorage(app);
      const storagePort = Number(process.env['NEXT_PUBLIC_STORAGE_EMULATOR_PORT']) || 9199;
      connectStorageEmulator(storage, emulatorHost, storagePort);

      emulatorInitialized = true;
    } catch {
      // Ignored if already connected
    }
  }

  return app;
}

export function getFirebaseAuth(): Auth {
  return getAuth(getFirebaseApp());
}

export function getFirebaseFirestore(): Firestore {
  return getFirestore(getFirebaseApp());
}

export function getFirebaseStorage(): FirebaseStorage {
  return getStorage(getFirebaseApp());
}
