
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { firebaseConfig } from './config';

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let db: Firestore | undefined;

console.log('[Firebase] File loaded. Attempting to initialize Firebase...');

// Ensure firebaseConfig has the essential values before trying to initialize
if (firebaseConfig.apiKey && firebaseConfig.projectId) {
  try {
    if (getApps().length === 0) {
      console.log('[Firebase] No existing Firebase app found. Initializing new app...');
      app = initializeApp(firebaseConfig);
      console.log('[Firebase] initializeApp called successfully.');
    } else {
      console.log('[Firebase] Existing Firebase app found. Getting app instance...');
      app = getApp();
      console.log('[Firebase] getApp called successfully.');
    }

    if (app) {
      console.log('[Firebase] Attempting to get Auth instance...');
      auth = getAuth(app);
      console.log('[Firebase] Auth instance obtained successfully.');

      console.log('[Firebase] Attempting to get Firestore instance...');
      db = getFirestore(app);
      console.log('[Firebase] Firestore instance obtained successfully.');
    } else {
      console.error('[Firebase] CRITICAL: Firebase app object is undefined after initialization/getApp attempts.');
    }

    console.log('[Firebase] Firebase Initialization Attempt COMPLETE.');

  } catch (error: any) {
    console.error('[Firebase] CRITICAL: Firebase Initialization FAILED. Error_Name:', error.name, 'Error_Message:', error.message, 'Full_Error:', error);
    // app, auth, db will remain undefined if initialization fails
  }
} else {
  console.error('[Firebase] CRITICAL: Firebase initialization skipped due to missing API Key or Project ID in firebaseConfig. Check environment variables.');
}

export { app, auth, db };
