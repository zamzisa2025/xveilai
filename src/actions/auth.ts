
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
  console.log('[handleRegister_V7_RestoredProfileSave] Action started.');
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    console.log('[handleRegister_V7_RestoredProfileSave] Email or password missing.');
    return { success: false, message: 'Email and password are required.' };
  }

  if (!auth) {
    console.error("[handleRegister_V7_RestoredProfileSave] Firebase auth service is not initialized. This is a critical server-side issue.");
    return { success: false, message: 'Authentication service is unavailable. Please try again later or contact support.' };
  }
  
  try {
    console.log(`[handleRegister_V7_RestoredProfileSave] Attempting to create user with email: ${email}`);
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    console.log(`[handleRegister_V7_RestoredProfileSave] User created successfully. UID: ${user.uid}`);

    // Ensure profile exists
    const profileResult = await ensureUserProfile(user.uid);
    if (!profileResult.success) {
      // Log the error but don't fail the entire registration process
      console.error(`[handleRegister] Failed to create initial profile, but user was created. UID: ${user.uid}. Error: ${profileResult.message}`);
    }
    
    return { success: true, userId: user.uid };
  } catch (error: any) {
    console.error(`[handleRegister_V7_RestoredProfileSave] Error during registration for email: ${email}. Code: ${error.code}, Message: ${error.message}`);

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
            case 'auth/operation-not-allowed':
                errorMessage = 'Email/password sign-up is not enabled. Please check Firebase console or contact support.';
                break;
            case 'auth/network-request-failed':
                errorMessage = 'A network error occurred while trying to register. Please check your internet connection and try again.';
                break;
            default: 
                errorMessage = `An error occurred during registration. (Code: ${error.code || 'UNKNOWN'}) Please try again.`;
        }
    } else if (error.message && typeof error.message === 'string') {
        errorMessage = `Registration failed: ${error.message}`;
    }
    return { success: false, message: errorMessage };
  }
}

export async function handleLogin(formData: FormData): Promise<AuthResult> {
  console.log('[handleLogin_V7] Action started.');
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    console.log('[handleLogin_V7] Email or password missing.');
    return { success: false, message: 'Email and password are required.' };
  }

  if (!auth) {
    console.error("[handleLogin_V7] Firebase auth service is not initialized. This is a critical server-side issue.");
    return { success: false, message: 'Authentication service is unavailable. Please try again later or contact support.' };
  }

  try {
    console.log(`[handleLogin_V7] Attempting to sign in with email: ${email}`);
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    console.log(`[handleLogin_V7] User signed in successfully. UID: ${userCredential.user.uid}`);
    return { success: true, userId: userCredential.user.uid };
  } catch (error: any) {
    console.error(`[handleLogin_V7] Error during login for email: ${email}. Code: ${error.code}, Message: ${error.message}`);
    let errorMessage = 'Login failed. Please check your credentials and try again.';
     if (error.code) {
        switch (error.code) {
            case 'auth/invalid-credential': 
            case 'auth/user-not-found': 
            case 'auth/wrong-password': 
                errorMessage = 'Invalid email or password. Please try again.';
                break;
            case 'auth/invalid-email':
                errorMessage = 'The email address is not valid. Please check and try again.';
                break;
            case 'auth/user-disabled':
                errorMessage = 'This user account has been disabled.';
                break;
            case 'auth/network-request-failed':
                errorMessage = 'A network error occurred while trying to log in. Please check your internet connection and try again.';
                break;
            default:
                errorMessage = `An error occurred during login. (Code: ${error.code || 'UNKNOWN'}) Please try again.`;
        }
    } else if (error.message && typeof error.message === 'string') {
        errorMessage = `Login failed: ${error.message}`;
    }
    return { success: false, message: errorMessage };
  }
}

export async function handleLogout(): Promise<AuthResult> {
  console.log('[handleLogout_V7] Action started.');
  if (!auth) {
    console.error("[handleLogout_V7] Firebase auth service is not initialized. This is a critical server-side issue.");
    return { success: false, message: 'Authentication service is unavailable.' };
  }
  try {
    console.log('[handleLogout_V7] Attempting to sign out.');
    await firebaseSignOut(auth);
    console.log('[handleLogout_V7] User signed out successfully.');
    return { success: true };
  } catch (error: any)
{
    console.error(`[handleLogout_V7] Error during logout. Code: ${error.code}, Message: ${error.message}`);
    let errorMessage = 'Logout failed due to an unexpected error.';
    if (error.message && typeof error.message === 'string') {
      errorMessage = `Logout failed: ${error.message}`;
    } else if (error.code) {
      errorMessage = `Logout failed (Code: ${error.code}). Please try again.`;
    }
    return { success: false, message: errorMessage };
  }
}
