
import { initializeApp, getApps, getApp, type App } from 'firebase-admin/app';
import { credential } from 'firebase-admin';

let adminApp: App;

if (getApps().length === 0) {
    if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
        adminApp = initializeApp({
            credential: credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY))
        });
    } else {
        // Fallback for local development without the service account key in env vars
        adminApp = initializeApp();
    }
} else {
    adminApp = getApp();
}

export { adminApp };
