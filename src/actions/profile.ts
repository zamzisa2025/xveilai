
'use server';

import { db } from '@/lib/firebase/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import type { BusinessProfile } from '@/types';

export async function saveBusinessProfile(profileData: BusinessProfile, userId: string): Promise<{ success: boolean; message?: string; data?: BusinessProfile }> {
  if (!userId) {
    console.error('[saveBusinessProfile] Critical error: userId is missing.');
    return { success: false, message: 'User not identified. Cannot save profile.' };
  }

  console.log(`[saveBusinessProfile] Attempting to save profile for UID: ${userId}`);
  console.log(`[saveBusinessProfile] Profile data being saved:`, JSON.stringify(profileData));

  if (!db) {
    console.error(`[saveBusinessProfile] Firestore (db) is not initialized. Cannot save profile.`);
    return { success: false, message: 'Database service is unavailable. Profile cannot be saved.' };
  }

  try {
    const profileRef = doc(db, 'businessProfiles', userId);
    await setDoc(profileRef, profileData, { merge: true });
    
    const savedData = { ...profileData, id: userId };
    console.log(`[saveBusinessProfile] Profile saved successfully for UID: ${userId}. Returned data:`, JSON.stringify(savedData));
    return { success: true, message: 'Business profile saved successfully!', data: savedData };
  } catch (error: any) {
    console.error(`[saveBusinessProfile] Error saving business profile for UID ${userId}:`, error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred while saving the profile.';
    return { success: false, message: `Failed to save business profile: ${errorMessage}` };
  }
}

export async function getBusinessProfile(userId: string): Promise<BusinessProfile | null> {
  if (!userId) {
     console.log('[[getBusinessProfile]] No userId provided, cannot fetch profile.');
     return null;
  }

  console.log(`[[getBusinessProfile]] Attempting to fetch profile for UID: ${userId}`);

  if (!db) {
    console.error(`[[getBusinessProfile]] Firestore (db) is not initialized. Cannot fetch profile.`);
    return null;
  }

  try {
    const profileRef = doc(db, 'businessProfiles', userId);
    const docSnap = await getDoc(profileRef);

    if (docSnap.exists()) {
      const fetchedData = { id: docSnap.id, ...docSnap.data() } as BusinessProfile;
      console.log(`[[getBusinessProfile]] Profile found for UID: ${userId}. Data:`, JSON.stringify(fetchedData));
      return fetchedData;
    } else {
      console.log(`[[getBusinessProfile]] No such business profile document for user: ${userId}`);
      return null;
    }
  } catch (error: any) {
    console.error(`[[getBusinessProfile]] Error fetching business profile for UID ${userId}:`, error);
    return null;
  }
}
