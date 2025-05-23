
// This file holds the configuration for your Firebase project.
// It has been populated with the values you provided.

export const firebaseConfig = {
  // Your actual apiKey value from Firebase
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyDHVBD2D05qiSnF4fuC4q3GxY86sHWu1jk",

  // Your actual authDomain value from Firebase
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "marketmaestro-6dcc0.firebaseapp.com",

  // Your actual projectId value from Firebase
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "marketmaestro-6dcc0",

  // Your actual storageBucket value from Firebase
  // Note: The value you provided "marketmaestro-6dcc0.firebasestorage.app" seems to be for Firebase Storage.
  // The typical value for the main firebaseConfig storageBucket is usually like "your-project-id.appspot.com".
  // However, I will use the value you provided. If you encounter issues with storage later, this might be a point to re-check.
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "marketmaestro-6dcc0.firebasestorage.app",

  // Your actual messagingSenderId value from Firebase
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "571194796323",

  // Your actual appId value from Firebase
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:571194796323:web:2acf562e51bff7c919c496",

  // Your actual measurementId value from Firebase (for Google Analytics)
  // This is often optional for basic Firebase services but good to have if you use Analytics.
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-RRSNKZYKEG"
};
