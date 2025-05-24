
'use server';

import { auth, db } from '@/lib/firebase/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import type { BusinessProfile } from '@/types';

// This ID must exactly match the MOCK_USER_ID in AuthContext.tsx for the workaround
const MOCK_USER_ID_FOR_PROFILE_ACTIONS = "MOCK_USER_ID_FOR_APP_ACCESS"; 

export async function saveBusinessProfile(profileData: BusinessProfile): Promise<{ success: boolean; message?: string; data?: BusinessProfile }> {
  let currentUserId = auth?.currentUser?.uid; // Use optional chaining for auth
  let isMockUser = false;

  if (!currentUserId) {
    console.log('[saveBusinessProfile_WORKAROUND] auth.currentUser is null. Using MOCK_USER_ID_FOR_PROFILE_ACTIONS for save.');
    currentUserId = MOCK_USER_ID_FOR_PROFILE_ACTIONS;
    isMockUser = true;
  }
  
  if (!currentUserId) { 
    console.error(`[saveBusinessProfile${isMockUser ? '_WORKAROUND' : ''}] Critical error: currentUserId is still undefined.`);
    return { success: false, message: 'User not identified. Cannot save profile.' };
  }

  console.log(`[saveBusinessProfile${isMockUser ? '_WORKAROUND' : ''}] Attempting to save profile for UID: ${currentUserId}`);
  console.log(`[saveBusinessProfile${isMockUser ? '_WORKAROUND' : ''}] Profile data being saved:`, JSON.stringify(profileData));


  if (!db) {
    console.error(`[saveBusinessProfile${isMockUser ? '_WORKAROUND' : ''}] Firestore (db) is not initialized. Cannot save profile.`);
    return { success: false, message: 'Database service is unavailable. Profile cannot be saved.' };
  }

  try {
    const profileRef = doc(db, 'businessProfiles', currentUserId);
    await setDoc(profileRef, profileData, { merge: true }); 
    // It's good practice to fetch the document after saving to ensure it's what we expect,
    // but for simplicity and to match previous behavior, we'll construct it.
    const savedData = { ...profileData, id: currentUserId };
    console.log(`[saveBusinessProfile${isMockUser ? '_WORKAROUND' : ''}] Profile saved successfully for UID: ${currentUserId}. Returned data:`, JSON.stringify(savedData));
    return { success: true, message: 'Business profile saved successfully!', data: savedData };
  } catch (error: any) {
    console.error(`[saveBusinessProfile${isMockUser ? '_WORKAROUND' : ''}] Error saving business profile for UID ${currentUserId}:`, error);
    return { success: false, message: error.message || 'Failed to save business profile.' };
  }
}

export async function getBusinessProfile(userId?: string): Promise<BusinessProfile | null> {
  let currentUserId = userId;
  let isMockUserQuery = false;

  if (!currentUserId) {
    currentUserId = auth?.currentUser?.uid; // Use optional chaining for auth
    if (!currentUserId) {
      console.log('[[getBusinessProfile_WORKAROUND]] No userId passed and auth.currentUser is null. Using MOCK_USER_ID_FOR_PROFILE_ACTIONS for fetch.');
      currentUserId = MOCK_USER_ID_FOR_PROFILE_ACTIONS;
      isMockUserQuery = true;
    }
  }
  
  if (!currentUserId) { 
     console.log('[[getBusinessProfile]] No user identifiable (passed, auth.currentUser, or mock), cannot fetch profile.');
     return null;
  }

  console.log(`[[getBusinessProfile${isMockUserQuery ? '_WORKAROUND' : ''}]] Attempting to fetch profile for UID: ${currentUserId}`);

  if (!db) {
    console.error(`[[getBusinessProfile${isMockUserQuery ? '_WORKAROUND' : ''}]] Firestore (db) is not initialized. Cannot fetch profile.`);
    return null;
  }

  try {
    const profileRef = doc(db, 'businessProfiles', currentUserId);
    const docSnap = await getDoc(profileRef);

    if (docSnap.exists()) {
      const fetchedData = { id: docSnap.id, ...docSnap.data() } as BusinessProfile;
      console.log(`[[getBusinessProfile${isMockUserQuery ? '_WORKAROUND' : ''}]] Profile found for UID: ${currentUserId}. Data:`, JSON.stringify(fetchedData));
      return fetchedData;
    } else {
      console.log(`[[getBusinessProfile${isMockUserQuery ? '_WORKAROUND' : ''}]] No such business profile document for user: ${currentUserId}`);
      return null; 
    }
  } catch (error: any) {
    console.error(`[[getBusinessProfile${isMockUserQuery ? '_WORKAROUND' : ''}]] Error fetching business profile for UID ${currentUserId}:`, error);
    return null;
  }
}
