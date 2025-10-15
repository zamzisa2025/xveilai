
'use server';

import { db } from '@/lib/firebase/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import type { BusinessProfile } from '@/types';
import { auth } from '@/lib/firebase/firebase'; // Corrected import path
import { MOCK_USER_ID_FOR_APP_ACCESS, USE_REAL_AUTH } from '@/contexts/AuthContext';


export async function saveBusinessProfile(profileData: BusinessProfile, userId: string): Promise<{ success: boolean; message?: string; data?: BusinessProfile }> {
  const effectiveUserId = USE_REAL_AUTH ? userId : MOCK_USER_ID_FOR_APP_ACCESS;
  
  if (!effectiveUserId) {
    console.error('[saveBusinessProfile] Critical error: effectiveUserId is missing.');
    return { success: false, message: 'User not identified. Cannot save profile.' };
  }

  console.log(`[saveBusinessProfile] Attempting to save profile for UID: ${effectiveUserId}`);
  console.log(`[saveBusinessProfile] Profile data being saved:`, JSON.stringify(profileData));

  if (!db) {
    console.error(`[saveBusinessProfile] Firestore (db) is not initialized. Cannot save profile.`);
    return { success: false, message: 'Database service is unavailable. Profile cannot be saved.' };
  }

  try {
    const profileRef = doc(db, 'businessProfiles', effectiveUserId);
    // Ensure the id field from the data object doesn't overwrite the document ref id
    const dataToSave = { ...profileData };
    
    // Firestore does not allow 'id' field to be written with setDoc when it's the document's name
    if ('id' in dataToSave) {
        delete (dataToSave as { id?: string }).id;
    }
    
    await setDoc(profileRef, dataToSave, { merge: true });
    
    const savedData = { ...dataToSave, id: effectiveUserId };
    console.log(`[saveBusinessProfile] Profile saved successfully for UID: ${effectiveUserId}. Returned data:`, JSON.stringify(savedData));
    return { success: true, message: 'Business profile saved successfully!', data: savedData };
  } catch (error: any) {
    console.error(`[saveBusinessProfile] Error saving business profile for UID ${effectiveUserId}:`, error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred while saving the profile.';
    // Specifically check for permission denied error to give a clearer message
    if (error.code === 'permission-denied') {
        return { success: false, message: 'Permission Denied: You do not have access to save this profile. Please ensure you are logged in correctly.' };
    }
    return { success: false, message: `Failed to save business profile: ${errorMessage}` };
  }
}

export async function getBusinessProfile(userId: string): Promise<BusinessProfile | null> {
  const effectiveUserId = USE_REAL_AUTH ? userId : MOCK_USER_ID_FOR_APP_ACCESS;

  if (!effectiveUserId) {
     console.log('[[getBusinessProfile]] No effective userId provided, cannot fetch profile.');
     return null;
  }

  console.log(`[[getBusinessProfile]] Attempting to fetch profile for UID: ${effectiveUserId}`);

  if (!db) {
    console.error(`[[getBusinessProfile]] Firestore (db) is not initialized. Cannot fetch profile.`);
    return null;
  }

  try {
    const profileRef = doc(db, 'businessProfiles', effectiveUserId);
    const docSnap = await getDoc(profileRef);

    if (docSnap.exists()) {
      const fetchedData = { id: docSnap.id, ...docSnap.data() } as BusinessProfile;
      console.log(`[[getBusinessProfile]] Profile found for UID: ${effectiveUserId}. Data:`, JSON.stringify(fetchedData));
      return fetchedData;
    } else {
      console.log(`[[getBusinessProfile]] No such business profile document for user: ${effectiveUserId}`);
      // If no profile exists, create and return an empty one with default strings
      const defaultProfile: BusinessProfile = {
        id: effectiveUserId,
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
    console.error(`[[getBusinessProfile]] Error fetching business profile for UID ${effectiveUserId}:`, error);
    return null;
  }
}
