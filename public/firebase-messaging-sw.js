
// This file must be in the public directory.

// Import the Firebase app and messaging modules
import { initializeApp } from 'firebase/app';
import { getMessaging } from 'firebase/messaging/sw';
import { getFirebaseConfig } from '@/lib/firebase/config'; // Adjust path as needed

// Initialize the Firebase app in the service worker
const firebaseConfig = getFirebaseConfig();
if (firebaseConfig && firebaseConfig.apiKey) {
  const app = initializeApp(firebaseConfig);
  const messaging = getMessaging(app);

  // Background message handler (optional, but good to have)
  // This is triggered when the app is in the background or closed.
  onBackgroundMessage(messaging, (payload) => {
    console.log('[firebase-messaging-sw.js] Received background message ', payload);

    // Customize the notification here
    const notificationTitle = payload.notification?.title || 'New Message';
    const notificationOptions = {
      body: payload.notification?.body || 'You have a new message.',
      icon: '/xveilai_logo_192.png' // Optional: path to an icon
    };

    self.registration.showNotification(notificationTitle, notificationOptions);
  });

  console.log('[firebase-messaging-sw.js] Firebase messaging service worker initialized.');
} else {
  console.error('[firebase-messaging-sw.js] Firebase config not found, service worker not initialized.');
}
