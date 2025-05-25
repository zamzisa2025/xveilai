
'use server';

import { db } from '@/lib/firebase/firebase'; // Assuming MOCK_USER_ID is handled by auth context or passed in
import { doc, setDoc, getDoc } from 'firebase/firestore';
import type { CrmChecklistProgress } from '@/types';

const MOCK_USER_ID_FOR_CRM_PROGRESS = "MOCK_USER_ID_FOR_APP_ACCESS"; // Consistent mock user ID

export async function saveCrmChecklistProgress(
  progress: CrmChecklistProgress,
  userId?: string // Optional userId, defaults to mock if not provided
): Promise<{ success: boolean; message?: string }> {
  const currentUserId = userId || MOCK_USER_ID_FOR_CRM_PROGRESS;
  if (!currentUserId) {
    console.error('[saveCrmChecklistProgress] User ID is missing.');
    return { success: false, message: 'User not identified. Cannot save progress.' };
  }
  if (!db) {
    console.error('[saveCrmChecklistProgress] Firestore (db) is not initialized.');
    return { success: false, message: 'Database service unavailable.' };
  }

  try {
    const progressRef = doc(db, 'crmChecklistProgress', currentUserId);
    await setDoc(progressRef, { items: progress }, { merge: true }); // Store progress under an 'items' field
    console.log(`[saveCrmChecklistProgress] Progress saved for UID: ${currentUserId}`);
    return { success: true, message: 'CRM Checklist progress saved.' };
  } catch (error: any) {
    console.error(`[saveCrmChecklistProgress] Error saving progress for UID ${currentUserId}:`, error);
    return { success: false, message: error.message || 'Failed to save CRM checklist progress.' };
  }
}

export async function getCrmChecklistProgress(
  userId?: string // Optional userId, defaults to mock if not provided
): Promise<CrmChecklistProgress | null> {
  const currentUserId = userId || MOCK_USER_ID_FOR_CRM_PROGRESS;

  if (!currentUserId) {
    console.error('[getCrmChecklistProgress] User ID is missing.');
    return null;
  }
  if (!db) {
    console.error('[getCrmChecklistProgress] Firestore (db) is not initialized.');
    return null;
  }

  try {
    const progressRef = doc(db, 'crmChecklistProgress', currentUserId);
    const docSnap = await getDoc(progressRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      console.log(`[getCrmChecklistProgress] Progress found for UID: ${currentUserId}`);
      return (data?.items as CrmChecklistProgress) || null; // Progress is stored under 'items' field
    } else {
      console.log(`[getCrmChecklistProgress] No progress document found for UID: ${currentUserId}`);
      return null;
    }
  } catch (error: any) {
    console.error(`[getCrmChecklistProgress] Error fetching progress for UID ${currentUserId}:`, error);
    return null;
  }
}
