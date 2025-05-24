
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { firebaseConfig } from './config';

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let db: Firestore | undefined;

console.log('[Firebase] Attempting to initialize Firebase...');

if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
  console.error('[Firebase] CRITICAL: Firebase initialization skipped due to missing API Key or Project ID in firebaseConfig. Check environment variables.');
} else {
  try {
    if (getApps().length === 0) {
      console.log('[Firebase] No existing Firebase app found. Initializing new app...');
      app = initializeApp(firebaseConfig);
    } else {
      console.log('[Firebase] Existing Firebase app found. Getting app instance...');
      app = getApp();
    }

    if (app) {
      console.log('[Firebase] Firebase app object obtained. Attempting to get Auth and Firestore instances...');
      auth = getAuth(app);
      db = getFirestore(app);
      console.log('[Firebase] Auth and Firestore instances obtained successfully.');
    } else {
      console.error('[Firebase] CRITICAL: Firebase app object is undefined after initialization/getApp attempts.');
    }
    console.log('[Firebase] Firebase Initialization Attempt COMPLETE.');
  } catch (error: any) {
    console.error('[Firebase] CRITICAL: Firebase Initialization FAILED. Error_Name:', error.name, 'Error_Message:', error.message);
  }
}

export { app, auth, db };
