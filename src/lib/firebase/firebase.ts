
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getMessaging, type Messaging } from 'firebase/messaging'; // Import Messaging
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { firebaseConfig } from './config';

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let db: Firestore | undefined;
let messaging: Messaging | undefined; // Declare messaging variable
let storage: FirebaseStorage | undefined;

console.log('[Firebase] File loaded. Attempting to initialize Firebase...');

if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
  console.error('[Firebase] CRITICAL: Firebase initialization skipped due to missing API Key or Project ID in firebaseConfig. Check environment variables.');
} else {
  try {
    if (getApps().length === 0) {
      console.log('[Firebase] No existing Firebase app found. Initializing new app...');
      app = initializeApp(firebaseConfig);
      console.log('[Firebase] initializeApp called successfully.');
    } else {
      console.log('[Firebase] Existing Firebase app found. Getting app instance...');
      app = getApp();
    }

    if (app) {
      console.log('[Firebase] Firebase app object obtained. Attempting to get Auth, Firestore, and Messaging instances...');
      auth = getAuth(app);
      console.log('[Firebase] Auth instance obtained successfully.');
      db = getFirestore(app);
      console.log('[Firebase] Firestore instance obtained successfully.');
      storage = getStorage(app);
      console.log('[Firebase] Storage instance obtained successfully.');
      
      // Initialize Firebase Messaging
      // Check if window is defined for client-side execution
      if (typeof window !== 'undefined') {
        try {
            messaging = getMessaging(app);
            console.log('[Firebase] Messaging instance obtained successfully.');
        } catch (e) {
            console.error('[Firebase] Error initializing Firebase Messaging. This is expected in SSR/service worker context initially.', e);
        }
      } else {
        console.log('[Firebase] Messaging initialization skipped (not in browser environment).');
      }

    } else {
      console.error('[Firebase] CRITICAL: Firebase app object is undefined after initialization/getApp attempts.');
    }
    console.log('[Firebase] Firebase Initialization Attempt COMPLETE.');
  } catch (error: any) {
    console.error('[Firebase] CRITICAL: Firebase Initialization FAILED. Error_Name:', error.name, 'Error_Message:', error.message);
    // console.error("[Firebase] Full error object:", error); // Temporarily commented for cleaner logs
  }
}

export { app, auth, db, messaging, storage }; // Export messaging and storage
