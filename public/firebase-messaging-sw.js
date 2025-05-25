
// DO NOT USE importScripts() here, as it might not work in all environments
// or with all bundlers if this file were to be processed further.
// Directly include or define necessary Firebase SDK parts if you were to use them here.

// This service worker can be kept simple for just receiving messages.
// For background notifications, Firebase handles displaying them if they are "notification" messages.
// For "data" messages, you would handle them here.

// IMPORTANT: This script needs to be able to initialize Firebase itself
// if it's going to do more complex background processing.
// However, for simple background message handling by Firebase SDK,
// this might be sufficient if the main app handles token registration.

// Hardcode Firebase config specific to this service worker if needed for advanced use.
// For basic message handling, the SDK might get config from the main app's initialization.
// If you need to initialize Firebase App here (e.g., for background data message processing):
/*
if (typeof firebase === 'undefined') {
  // Dynamically load Firebase scripts if not already loaded (less common for service workers)
  // importScripts('https://www.gstatic.com/firebasejs/9.6.1/firebase-app-compat.js');
  // importScripts('https://www.gstatic.com/firebasejs/9.6.1/firebase-messaging-compat.js');
}

// These placeholders MUST be replaced with your actual Firebase project configuration values.
const firebaseConfig = {
  apiKey: "AIzaSyDHVBD2D05qiSnF4fuC4q3GxY86sHWu1jk",
  authDomain: "marketmaestro-6dcc0.firebaseapp.com",
  projectId: "marketmaestro-6dcc0",
  storageBucket: "marketmaestro-6dcc0.appspot.com",
  messagingSenderId: "571194796323",
  appId: "1:571194796323:web:2acf562e51bff7c919c496",
  measurementId: "G-RRSNKZYKEG"
};

// Initialize Firebase
// Ensure Firebase is initialized only once
if (typeof firebase !== 'undefined' && !firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
} else if (typeof firebase === 'undefined') {
  console.error("Firebase SDK not loaded in service worker. Cannot initialize app.");
}


if (typeof firebase !== 'undefined' && firebase.messaging) {
  const messaging = firebase.messaging();

  messaging.onBackgroundMessage((payload) => {
    console.log(
      '[firebase-messaging-sw.js] Received background message ',
      payload
    );
    // Customize notification here
    const notificationTitle = payload.notification?.title || 'New Message';
    const notificationOptions = {
      body: payload.notification?.body || 'You have a new message.',
      icon: payload.notification?.icon || '/firebase-logo.png', // Default icon
    };

    self.registration.showNotification(notificationTitle, notificationOptions);
  });
} else {
   console.log("[firebase-messaging-sw.js] Firebase or Firebase Messaging not available. Background messages might not be handled.");
}

self.addEventListener('install', (event) => {
  console.log('[firebase-messaging-sw.js] Service worker installing...');
  // Perform install steps
});

self.addEventListener('activate', (event) => {
  console.log('[firebase-messaging-sw.js] Service worker activating...');
  // Perform activation steps
});

self.addEventListener('fetch', (event) => {
  // This service worker isn't primarily for fetch events (caching, etc.)
  // but you could add that functionality here if needed.
  // console.log('[firebase-messaging-sw.js] Fetching:', event.request.url);
});
*/

// A very basic service worker for Firebase Messaging:
// It's often enough for Firebase to handle background notifications
// if the main app registers the service worker and handles token generation.

// This console log helps confirm the service worker is active.
console.log('[firebase-messaging-sw.js] Service Worker loaded and running.');

// If using the compat libraries (v8 style for messaging in SW)
// you would do something like this:
/*
importScripts('https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/8.10.1/firebase-messaging.js');

const firebaseConfig = {
  apiKey: "AIzaSyDHVBD2D05qiSnF4fuC4q3GxY86sHWu1jk",
  authDomain: "marketmaestro-6dcc0.firebaseapp.com",
  projectId: "marketmaestro-6dcc0",
  storageBucket: "marketmaestro-6dcc0.appspot.com",
  messagingSenderId: "571194796323",
  appId: "1:571194796323:web:2acf562e51bff7c919c496",
  measurementId: "G-RRSNKZYKEG"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: payload.notification.icon || '/marketmaestro_icon.png', // Ensure you have an icon at this path
  };
  self.registration.showNotification(notificationTitle, notificationOptions);
});
*/

// For Next.js with modern Firebase v9+ SDK, it's often recommended to
// keep this service worker very simple, primarily to be registered.
// The main app handles token logic, and Firebase uses this SW to
// display notifications when the app tab is not active.

self.addEventListener('push', (event) => {
  // This event is triggered when a push message is received.
  // If Firebase SDK is handling it, this might not be strictly necessary
  // unless you want custom handling of all push events.
  console.log('[firebase-messaging-sw.js] Push event received:', event);
});
