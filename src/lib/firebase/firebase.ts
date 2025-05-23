
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { firebaseConfig } from './config';

let app;
let auth;
let db;

try {
  console.log('[Firebase] Attempting to initialize Firebase...');
  app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
  auth = getAuth(app);
  db = getFirestore(app);
  console.log('[Firebase] Initialization successful.');
} catch (error) {
  console.error('[Firebase] Initialization FAILED:', error);
  // Fallback or default values if necessary, though for auth/db this is tricky
  // For now, app, auth, db might be undefined if initialization fails
}

export { app, auth, db };
