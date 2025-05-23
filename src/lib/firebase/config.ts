
// This file holds the configuration for your Firebase project.
// You need to replace the placeholder values below with the actual
// configuration values from YOUR Firebase project.
//
// You just found these values in your Firebase console by:
// 1. Going to Project Settings.
// 2. Scrolling to "Your apps".
// 3. Selecting your web app.
// 4. Clicking the "Config" radio button under "SDK setup and configuration".
//
// Now, carefully copy each value from the `firebaseConfig` object you see
// in the Firebase console and paste it into the corresponding placeholder below.
// For example, replace "YOUR_API_KEY_HERE" with the actual apiKey string.

export const firebaseConfig = {
  // Replace "YOUR_API_KEY_HERE" with the actual apiKey value from Firebase
  // It will look something like: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXX"
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "YOUR_API_KEY_HERE",

  // Replace "YOUR_PROJECT_ID.firebaseapp.com" with the actual authDomain value from Firebase
  // It will look something like: "your-project-name.firebaseapp.com"
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "YOUR_PROJECT_ID.firebaseapp.com",

  // Replace "YOUR_PROJECT_ID_HERE" with the actual projectId value from Firebase
  // It will look something like: "your-project-name"
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "YOUR_PROJECT_ID_HERE",

  // Replace "YOUR_PROJECT_ID.appspot.com" with the actual storageBucket value from Firebase
  // It will look something like: "your-project-name.appspot.com"
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "YOUR_PROJECT_ID.appspot.com",

  // Replace "YOUR_MESSAGING_SENDER_ID_HERE" with the actual messagingSenderId value from Firebase
  // It will look something like: "123456789012"
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "YOUR_MESSAGING_SENDER_ID_HERE",

  // Replace "YOUR_APP_ID_HERE" with the actual appId value from Firebase
  // It will look something like: "1:123456789012:web:XXXXXXXXXXXXXXXXXXXXXX"
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "YOUR_APP_ID_HERE",
};
