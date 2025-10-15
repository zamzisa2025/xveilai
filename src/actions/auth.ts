
'use server';

import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut as firebaseSignOut } from 'firebase/auth';
import { auth, db } from '@/lib/firebase/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import type { BusinessProfile } from '@/types';

export interface AuthResult {
  success: boolean;
  message?: string;
  userId?: string;
}

export async function ensureUserProfile(userId: string): Promise<{ success: boolean; message?: string }> {
  if (!db) {
    console.error("[ensureUserProfile] Firestore (db) is not initialized.");
    return { success: false, message: 'Database service is unavailable.' };
  }

  const profileRef = doc(db, 'businessProfiles', userId);

  try {
    const docSnap = await getDoc(profileRef);
    if (!docSnap.exists()) {
      console.log(`[ensureUserProfile] No profile found for UID: ${userId}. Creating new profile.`);
      const initialProfile: BusinessProfile = {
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
      await setDoc(profileRef, initialProfile);
      console.log(`[ensureUserProfile] Initial profile created successfully for UID: ${userId}`);
    } else {
      console.log(`[ensureUserProfile] Profile already exists for UID: ${userId}. No action taken.`);
    }
    return { success: true };
  } catch (error: any) {
    console.error(`[ensureUserProfile] Error ensuring profile for UID ${userId}:`, error);
    return { success: false, message: error.message || 'Failed to ensure user profile.' };
  }
}

export async function handleRegister(formData: FormData): Promise<AuthResult> {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { success: false, message: 'Email and password are required.' };
  }

  if (!auth || !db) {
    console.error("[handleRegister] Firebase auth or db service is not initialized.");
    return { success: false, message: 'Authentication or Database service is unavailable. Please try again later or contact support.' };
  }
  
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    const profileResult = await ensureUserProfile(user.uid);
    if (!profileResult.success) {
      console.error(`[handleRegister] Failed to create initial profile, but user was created. UID: ${user.uid}. Error: ${profileResult.message}`);
    }
    
    return { success: true, userId: user.uid };
  } catch (error: any) {
    let errorMessage = 'Registration failed. Please try again.';
    if (error.code) {
        switch (error.code) {
            case 'auth/email-already-in-use':
                errorMessage = 'This email address is already in use. Please try a different email or login.';
                break;
            case 'auth/weak-password':
                errorMessage = 'The password is too weak. Please use a stronger password (at least 6 characters).';
                break;
            case 'auth/invalid-email':
                errorMessage = 'The email address is not valid. Please check and try again.';
                break;
            default: 
                errorMessage = `An error occurred during registration. (Code: ${error.code || 'UNKNOWN'}) Please try again.`;
        }
    }
    return { success: false, message: errorMessage };
  }
}

export async function handleLogin(formData: FormData): Promise<AuthResult> {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { success: false, message: 'Email and password are required.' };
  }

  if (!auth) {
    console.error("[handleLogin] Firebase auth service is not initialized.");
    return { success: false, message: 'Authentication service is unavailable. Please try again later or contact support.' };
  }

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { success: true, userId: userCredential.user.uid };
  } catch (error: any) {
    let errorMessage = 'Login failed. Please check your credentials and try again.';
     if (error.code) {
        switch (error.code) {
            case 'auth/invalid-credential': 
            case 'auth/user-not-found': 
            case 'auth/wrong-password': 
                errorMessage = 'Invalid email or password. Please try again.';
                break;
            case 'auth/user-disabled':
                errorMessage = 'This user account has been disabled.';
                break;
            default:
                errorMessage = `An error occurred during login. (Code: ${error.code || 'UNKNOWN'}) Please try again.`;
        }
    }
    return { success: false, message: errorMessage };
  }
}

export async function handleLogout(): Promise<AuthResult> {
  if (!auth) {
    console.error("[handleLogout] Firebase auth service is not initialized.");
    return { success: false, message: 'Authentication service is unavailable.' };
  }
  try {
    await firebaseSignOut(auth);
    return { success: true };
  } catch (error: any)_ {
    let errorMessage = "An unexpected error occurred during logout.";
    if (error.message) {
      errorMessage = error.message;
    }
    return { success: false, message: errorMessage };
  }
}
