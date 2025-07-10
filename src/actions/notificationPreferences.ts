
'use server';

import { db } from '@/lib/firebase/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import type { NotificationPreferencesData } from '@/types';
import { MOCK_USER_ID_FOR_APP_ACCESS, USE_REAL_AUTH } from '@/contexts/AuthContext';

export async function saveNotificationPreferences(
  preferences: NotificationPreferencesData,
  userId: string
): Promise<{ success: boolean; message?: string }> {
  const effectiveUserId = USE_REAL_AUTH ? userId : MOCK_USER_ID_FOR_APP_ACCESS;

  if (!effectiveUserId) {
    console.error('[saveNotificationPreferences] User ID is missing.');
    return { success: false, message: 'User not identified. Cannot save preferences.' };
  }
  if (!db) {
    console.error('[saveNotificationPreferences] Firestore (db) is not initialized.');
    return { success: false, message: 'Database service unavailable.' };
  }

  try {
    const preferencesRef = doc(db, 'userNotificationPreferences', effectiveUserId);
    await setDoc(preferencesRef, preferences, { merge: true });
    console.log(`[saveNotificationPreferences] Preferences saved for UID: ${effectiveUserId}`);
    return { success: true, message: 'Notification preferences saved.' };
  } catch (error: any) {
    console.error(`[saveNotificationPreferences] Error saving preferences for UID ${effectiveUserId}:`, error);
    return { success: false, message: error.message || 'Failed to save notification preferences.' };
  }
}

export async function getNotificationPreferences(
  userId: string
): Promise<NotificationPreferencesData | null> {
  const effectiveUserId = USE_REAL_AUTH ? userId : MOCK_USER_ID_FOR_APP_ACCESS;

  if (!effectiveUserId) {
    console.error('[getNotificationPreferences] User ID is missing.');
    return null;
  }
  if (!db) {
    console.error('[getNotificationPreferences] Firestore (db) is not initialized.');
    return null;
  }

  try {
    const preferencesRef = doc(db, 'userNotificationPreferences', effectiveUserId);
    const docSnap = await getDoc(preferencesRef);

    if (docSnap.exists()) {
      console.log(`[getNotificationPreferences] Preferences found for UID: ${effectiveUserId}`);
      return docSnap.data() as NotificationPreferencesData;
    } else {
      console.log(`[getNotificationPreferences] No preferences document found for UID: ${effectiveUserId}. Returning defaults.`);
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
    console.error(`[getNotificationPreferences] Error fetching preferences for UID ${effectiveUserId}:`, error);
    return null; // Or return default on error as well
  }
}
