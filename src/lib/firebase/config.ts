
// This file holds the configuration for your Firebase project.
// You need to replace the placeholder values below with the actual
// configuration values from YOUR Firebase project.
//
// How to find your Firebase config:
// 1. Go to the Firebase console (https://console.firebase.google.com/).
// 2. Select your project.
// 3. Go to Project Settings (click the gear icon ⚙️ near Project Overview).
// 4. In the "General" tab, scroll down to "Your apps".
// 5. If you haven't added a web app, click "</>" to add one.
// 6. Find your web app, then look for "SDK setup and configuration" and select "Config".
// 7. Copy the values from the `firebaseConfig` object you see there into the placeholders below.

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "YOUR_API_KEY_HERE", // Replace "YOUR_API_KEY_HERE" with your actual apiKey
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "YOUR_PROJECT_ID.firebaseapp.com", // Replace "YOUR_PROJECT_ID.firebaseapp.com" with your actual authDomain
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "YOUR_PROJECT_ID_HERE", // Replace "YOUR_PROJECT_ID_HERE" with your actual projectId
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "YOUR_PROJECT_ID.appspot.com", // Replace "YOUR_PROJECT_ID.appspot.com" with your actual storageBucket
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "YOUR_MESSAGING_SENDER_ID_HERE", // Replace "YOUR_MESSAGING_SENDER_ID_HERE" with your actual messagingSenderId
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "YOUR_APP_ID_HERE", // Replace "YOUR_APP_ID_HERE" with your actual appId
};
