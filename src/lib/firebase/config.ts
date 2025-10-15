// src/lib/firebase/config.ts
// This file holds the configuration for your Firebase project and other third-party services.
// It reads values from environment variables.

// Re-export the raw config for use in the service worker
export function getFirebaseConfig() {
  return {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
    vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
  };
}

export const firebaseConfig = getFirebaseConfig();

export const facebookConfig = {
  appId: process.env.NEXT_PUBLIC_FACEBOOK_APP_ID,
};

export const tiktokConfig = {
  clientKey: process.env.NEXT_PUBLIC_TIKTOK_CLIENT_KEY,
  clientSecret: process.env.TIKTOK_CLIENT_SECRET, // This should NOT have NEXT_PUBLIC_ prefix
};

// Basic validation to ensure essential keys are present
if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
  console.error(
    'CRITICAL FIREBASE CONFIG ERROR: API Key or Project ID is missing. Check your .env.local file and ensure NEXT_PUBLIC_FIREBASE_API_KEY and NEXT_PUBLIC_FIREBASE_PROJECT_ID are set.'
  );
}

if (!firebaseConfig.vapidKey || firebaseConfig.vapidKey === 'YOUR_VAPID_KEY_HERE') {
  console.warn(
    '[Firebase Config] VAPID key for FCM is missing or is a placeholder. Web push notifications will not work. Please set NEXT_PUBLIC_FIREBASE_VAPID_KEY in your .env.local file. You can generate this key in your Firebase Project Settings > Cloud Messaging > Web Push certificates.'
  );
}

// We won't make Facebook App ID critical for the app to load, but features using it will fail.
if (!facebookConfig.appId || facebookConfig.appId === "YOUR_FACEBOOK_APP_ID_HERE") {
  console.warn(
    '[Facebook Config] Facebook App ID is not configured or is set to the placeholder. Facebook integration will not work. Please set NEXT_PUBLIC_FACEBOOK_APP_ID in your .env.local file.'
  );
}

if (!tiktokConfig.clientKey || tiktokConfig.clientKey === "YOUR_TIKTOK_CLIENT_KEY_HERE") {
    console.warn(
        '[TikTok Config] TikTok Client Key is not configured. The TikTok integration will not work. Please set NEXT_PUBLIC_TIKTOK_CLIENT_KEY in your environment variables.'
    );
}
if (!tiktokConfig.clientSecret) {
    console.warn(
        '[TikTok Config] TikTok Client Secret is not configured. The TikTok integration will not work. Please set TIKTOK_CLIENT_SECRET in your environment variables.'
    );
}
