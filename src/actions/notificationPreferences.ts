
'use server';

import { db } from '@/lib/firebase/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import type { NotificationPreferencesData } from '@/types';

// This ID must exactly match the MOCK_USER_ID in AuthContext.tsx for the workaround
const MOCK_USER_ID_FOR_PREFERENCES = "MOCK_USER_ID_FOR_APP_ACCESS";

export async function saveNotificationPreferences(
  preferences: NotificationPreferencesData,
  userId?: string // Optional userId, defaults to mock if not provided
): Promise<{ success: boolean; message?: string }> {
  const currentUserId = userId || MOCK_USER_ID_FOR_PREFERENCES;
  if (!currentUserId) {
    console.error('[saveNotificationPreferences] User ID is missing.');
    return { success: false, message: 'User not identified. Cannot save preferences.' };
  }
  if (!db) {
    console.error('[saveNotificationPreferences] Firestore (db) is not initialized.');
    return { success: false, message: 'Database service unavailable.' };
  }

  try {
    const preferencesRef = doc(db, 'userNotificationPreferences', currentUserId);
    await setDoc(preferencesRef, preferences, { merge: true });
    console.log(`[saveNotificationPreferences] Preferences saved for UID: ${currentUserId}`);
    return { success: true, message: 'Notification preferences saved.' };
  } catch (error: any) {
    console.error(`[saveNotificationPreferences] Error saving preferences for UID ${currentUserId}:`, error);
    return { success: false, message: error.message || 'Failed to save notification preferences.' };
  }
}

export async function getNotificationPreferences(
  userId?: string // Optional userId, defaults to mock if not provided
): Promise<NotificationPreferencesData | null> {
  const currentUserId = userId || MOCK_USER_ID_FOR_PREFERENCES;
  if (!currentUserId) {
    console.error('[getNotificationPreferences] User ID is missing.');
    return null;
  }
  if (!db) {
    console.error('[getNotificationPreferences] Firestore (db) is not initialized.');
    return null;
  }

  try {
    const preferencesRef = doc(db, 'userNotificationPreferences', currentUserId);
    const docSnap = await getDoc(preferencesRef);

    if (docSnap.exists()) {
      console.log(`[getNotificationPreferences] Preferences found for UID: ${currentUserId}`);
      return docSnap.data() as NotificationPreferencesData;
    } else {
      console.log(`[getNotificationPreferences] No preferences document found for UID: ${currentUserId}. Returning defaults.`);
      // Return default preferences if none found
      return {
        enableInAppNotifications: true,
        enableEmailSummaries: true,
        emailSummaryFrequency: 'weekly',
        alertForPerformanceDips: true,
        alertForNewCompetitors: false,
        alertForOpportunities: true,
      };
    }
  } catch (error: any) {
    console.error(`[getNotificationPreferences] Error fetching preferences for UID ${currentUserId}:`, error);
    return null; // Or return default on error as well
  }
}
