
'use server';

import { auth, db } from '@/lib/firebase/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import type { BusinessProfile } from '@/types';

export async function saveBusinessProfile(profileData: BusinessProfile): Promise<{ success: boolean; message?: string; data?: BusinessProfile }> {
  const user = auth.currentUser;
  if (!user) {
    return { success: false, message: 'User not authenticated.' };
  }

  try {
    const profileRef = doc(db, 'businessProfiles', user.uid);
    await setDoc(profileRef, profileData, { merge: true }); 
    return { success: true, message: 'Business profile saved successfully!', data: { ...profileData, id: user.uid } };
  } catch (error: any) {
    console.error("Error saving business profile:", error);
    return { success: false, message: error.message || 'Failed to save business profile.' };
  }
}

export async function getBusinessProfile(userId?: string): Promise<BusinessProfile | null> {
  let currentUserId = userId;
  if (!currentUserId) {
    const user = auth.currentUser;
    if (!user) {
      console.log('[[getBusinessProfile]] No user authenticated (neither passed nor in auth.currentUser), cannot fetch profile.');
      return null;
    }
    currentUserId = user.uid;
  }

  console.log(`[[getBusinessProfile]] Attempting to fetch profile for UID: ${currentUserId}`);

  if (!db) {
    console.error("[[getBusinessProfile]] Firestore (db) is not initialized. Cannot fetch profile.");
    return null;
  }

  try {
    const profileRef = doc(db, 'businessProfiles', currentUserId);
    const docSnap = await getDoc(profileRef);

    if (docSnap.exists()) {
      console.log(`[[getBusinessProfile]] Profile found for UID: ${currentUserId}`);
      return { id: docSnap.id, ...docSnap.data() } as BusinessProfile;
    } else {
      console.log(`[[getBusinessProfile]] No such business profile document for user: ${currentUserId}`);
      return null; 
    }
  } catch (error: any) {
    console.error(`[[getBusinessProfile]] Error fetching business profile for UID ${currentUserId}:`, error);
    return null;
  }
}
