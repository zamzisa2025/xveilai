
'use server';

import { db } from '@/lib/firebase/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import type { BusinessProfile } from '@/types';

export async function saveBusinessProfile(profileData: BusinessProfile, userId: string): Promise<{ success: boolean; message?: string; data?: BusinessProfile }> {
  if (!userId) {
    console.error('[saveBusinessProfile] Critical error: userId is missing.');
    return { success: false, message: 'User not identified. Cannot save profile.' };
  }

  if (!db) {
    console.error(`[saveBusinessProfile] Firestore (db) is not initialized. Cannot save profile.`);
    return { success: false, message: 'Database service is unavailable. Profile cannot be saved.' };
  }

  try {
    const profileRef = doc(db, 'businessProfiles', userId);
    const dataToSave = { ...profileData };
    
    if ('id' in dataToSave) {
        delete (dataToSave as { id?: string }).id;
    }
    
    await setDoc(profileRef, dataToSave, { merge: true });
    
    const savedData = { ...dataToSave, id: userId };
    return { success: true, message: 'Business profile saved successfully!', data: savedData };
  } catch (error: any) {
    console.error(`[saveBusinessProfile] Error saving business profile for UID ${userId}:`, error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred while saving the profile.';
    if (error.code === 'permission-denied') {
        return { success: false, message: 'Permission Denied: You do not have access to save this profile. Please ensure you are logged in correctly.' };
    }
    return { success: false, message: `Failed to save business profile: ${errorMessage}` };
  }
}

export async function getBusinessProfile(userId: string): Promise<BusinessProfile | null> {
  if (!userId) {
     console.log('[[getBusinessProfile]] No userId provided, cannot fetch profile.');
     return null;
  }

  if (!db) {
    console.error(`[[getBusinessProfile]] Firestore (db) is not initialized. Cannot fetch profile.`);
    return null;
  }

  try {
    const profileRef = doc(db, 'businessProfiles', userId);
    const docSnap = await getDoc(profileRef);

    if (docSnap.exists()) {
      const fetchedData = { id: docSnap.id, ...docSnap.data() } as BusinessProfile;
      return fetchedData;
    } else {
      const defaultProfile: BusinessProfile = {
        id: userId,
        name: '',
        niche: '',
        product: '',
        tone: '',
        targetAudience: '',
        audiencePainPoints: '',
        marketingGoals: '',
        competitors: '',
        uniqueSellingProposition: '',
        brandVoice: '',
        brandPillars: '',
        visualIdentityNotes: '',
        customPromptsOrNotes: '',
      };
      return defaultProfile;
    }
  } catch (error: any) {
    console.error(`[[getBusinessProfile]] Error fetching business profile for UID ${userId}:`, error);
    return null;
  }
}
