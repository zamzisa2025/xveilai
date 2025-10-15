
'use server';

import { db } from '@/lib/firebase/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

/**
 * Saves a user's FCM device token to Firestore.
 * This allows the backend to send push notifications to specific devices.
 * @param token The FCM token to save.
 * @param userId The ID of the user to associate the token with.
 * @returns An object indicating success or failure.
 */
export async function saveFcmToken(
  token: string,
  userId: string
): Promise<{ success: boolean; message?: string }> {
  if (!userId) {
    console.error('[saveFcmToken] User ID is missing.');
    return { success: false, message: 'User not identified. Cannot save FCM token.' };
  }
  if (!token) {
    console.error('[saveFcmToken] FCM token is missing.');
    return { success: false, message: 'FCM token is missing.' };
  }
  if (!db) {
    console.error('[saveFcmToken] Firestore (db) is not initialized.');
    return { success: false, message: 'Database service unavailable.' };
  }

  try {
    const tokenRef = doc(db, 'users', userId, 'fcmTokens', token);
    
    await setDoc(tokenRef, {
      createdAt: serverTimestamp(),
      lastUsed: serverTimestamp(),
      platform: 'web', // We can extend this later for iOS/Android
    });

    return { success: true };
  } catch (error: any) {
    console.error(`[saveFcmToken] Error saving FCM token for UID ${userId}:`, error);
    return { success: false, message: error.message || 'Failed to save FCM token.' };
  }
}
