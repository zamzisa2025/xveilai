// src/lib/firebase/config.ts
// This file holds the configuration for your Firebase project and other third-party services.

export const firebaseConfig = {
  apiKey: "AIzaSyDJ-bUREiGljalrTqyQsr18hz1qcKyFtgs",
  authDomain: "marketmaestro-2u5rx.firebaseapp.com",
  projectId: "marketmaestro-2u5rx",
  storageBucket: "marketmaestro-2u5rx.firebasestorage.app",
  messagingSenderId: "719499588926",
  appId: "1:719499588926:web:ee49d8a7a9438d92df286f",
  vapidKey: "BKygUQv2sTlytAQwzkJNDJbXnSFI52ZDtcA_TCKj0hzFse8yK54GjZhq5XK05zCNq3V3O9gv-OYOyAdatywCzLY", // Added for FCM
};

// Re-export a getter function for compatibility, though it now returns the static object.
export function getFirebaseConfig() {
  return firebaseConfig;
}

export const facebookConfig = {
  appId: process.env.NEXT_PUBLIC_FACEBOOK_APP_ID,
};

export const tiktokConfig = {
  clientKey: process.env.NEXT_PUBLIC_TIKTOK_CLIENT_KEY,
  clientSecret: process.env.TIKTOK_CLIENT_SECRET,
};

// Basic validation to ensure essential keys are present
if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
  console.error(
    'CRITICAL FIREBASE CONFIG ERROR: API Key or Project ID is missing. Check your firebase config in src/lib/firebase/config.ts.'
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
