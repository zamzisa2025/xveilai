
'use server';

import { db } from '@/lib/firebase/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import type { CrmChecklistProgress } from '@/types';

export async function saveCrmChecklistProgress(
  progress: CrmChecklistProgress,
  userId: string
): Promise<{ success: boolean; message?: string }> {
  if (!userId) {
    console.error('[saveCrmChecklistProgress] User ID is missing.');
    return { success: false, message: 'User not identified. Cannot save progress.' };
  }
  if (!db) {
    console.error('[saveCrmChecklistProgress] Firestore (db) is not initialized.');
    return { success: false, message: 'Database service unavailable.' };
  }

  try {
    const progressRef = doc(db, 'crmChecklistProgress', userId);
    await setDoc(progressRef, { items: progress }, { merge: true });
    return { success: true, message: 'CRM Checklist progress saved.' };
  } catch (error: any) {
    console.error(`[saveCrmChecklistProgress] Error saving progress for UID ${userId}:`, error);
    return { success: false, message: error.message || 'Failed to save CRM checklist progress.' };
  }
}

export async function getCrmChecklistProgress(
  userId: string
): Promise<CrmChecklistProgress | null> {
  if (!userId) {
    console.error('[getCrmChecklistProgress] User ID is missing.');
    return null;
  }
  if (!db) {
    console.error('[getCrmChecklistProgress] Firestore (db) is not initialized.');
    return null;
  }

  try {
    const progressRef = doc(db, 'crmChecklistProgress', userId);
    const docSnap = await getDoc(progressRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      return (data?.items as CrmChecklistProgress) || null;
    } else {
      return null;
    }
  } catch (error: any) {
    console.error(`[getCrmChecklistProgress] Error fetching progress for UID ${userId}:`, error);
    return null;
  }
}
