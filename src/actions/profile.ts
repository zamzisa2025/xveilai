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
    await setDoc(profileRef, profileData, { merge: true }); // Use merge to update existing fields or create new doc
    return { success: true, message: 'Business profile saved successfully!', data: { ...profileData, id: user.uid } };
  } catch (error: any) {
    console.error("Error saving business profile:", error);
    return { success: false, message: error.message || 'Failed to save business profile.' };
  }
}

export async function getBusinessProfile(): Promise<BusinessProfile | null> {
  const user = auth.currentUser;
  if (!user) {
    console.log('No user authenticated, cannot fetch profile.');
    return null;
  }

  try {
    const profileRef = doc(db, 'businessProfiles', user.uid);
    const docSnap = await getDoc(profileRef);

    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as BusinessProfile;
    } else {
      console.log('No such business profile document for user:', user.uid);
      // Optionally, return a default empty profile or create one
      // For now, returning null if not found.
      return null; 
    }
  } catch (error: any) {
    console.error("Error fetching business profile:", error);
    return null;
  }
}
