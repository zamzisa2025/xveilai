
'use server';

import { db } from '@/lib/firebase/firebase';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { MOCK_USER_ID_FOR_APP_ACCESS, USE_REAL_AUTH } from '@/contexts/AuthContext';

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
  const effectiveUserId = USE_REAL_AUTH ? userId : MOCK_USER_ID_FOR_APP_ACCESS;

  if (!effectiveUserId) {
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
    // We use the token as the document ID in a subcollection for the user
    // This makes it easy to add/remove tokens for a user without conflicts.
    const tokenRef = doc(db, 'users', effectiveUserId, 'fcmTokens', token);
    
    await setDoc(tokenRef, {
      createdAt: serverTimestamp(),
      lastUsed: serverTimestamp(),
      platform: 'web', // We can extend this later for iOS/Android
    });

    console.log(`[saveFcmToken] FCM token saved for UID: ${effectiveUserId}`);
    return { success: true };
  } catch (error: any) {
    console.error(`[saveFcmToken] Error saving FCM token for UID ${effectiveUserId}:`, error);
    return { success: false, message: error.message || 'Failed to save FCM token.' };
  }
}
