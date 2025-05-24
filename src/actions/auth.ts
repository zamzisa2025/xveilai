
'use server';

import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut as firebaseSignOut } from 'firebase/auth';
import { auth, db } from '@/lib/firebase/firebase';
import { doc, setDoc } from 'firebase/firestore';
import type { BusinessProfile } from '@/types';

export interface AuthResult {
  success: boolean;
  message?: string;
  userId?: string;
}

export async function handleRegister(formData: FormData): Promise<AuthResult> {
  console.log('[handleRegister] Action started.');
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    console.log('[handleRegister] Email or password missing.');
    return { success: false, message: 'Email and password are required.' };
  }

  if (!auth) {
    console.error("[handleRegister] Firebase auth service is not initialized. This is a critical server-side issue.");
    return { success: false, message: 'Authentication service is unavailable. Please try again later or contact support.' };
  }
  // DIAGNOSTIC: Temporarily removed db check as we are not using it in this diagnostic version
  // if (!db) {
  //   console.error("[handleRegister] Firebase Firestore service (db) is not initialized. This is a critical server-side issue.");
  //   return { success: false, message: 'Database service is unavailable. User profile cannot be created.' };
  // }

  try {
    console.log(`[handleRegister] Attempting to create user with email: ${email}`);
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    console.log(`[handleRegister] User created successfully. UID: ${user.uid}`);

    // DIAGNOSTIC: Temporarily commenting out Firestore profile creation
    /*
    const initialProfile: BusinessProfile = {
      name: '',
      niche: '',
      product: '',
      tone: '',
      targetAudience: '',
      marketingGoals: '',
      competitors: '',
      uniqueSellingProposition: '',
    };

    console.log(`[handleRegister] Attempting to set initial profile for UID: ${user.uid}`);
    const profileRef = doc(db, 'businessProfiles', user.uid);
    await setDoc(profileRef, initialProfile);
    console.log(`[handleRegister] Initial profile set successfully for UID: ${user.uid}`);
    */
    console.log('[handleRegister] DIAGNOSTIC: Skipped Firestore profile creation.');

    return { success: true, userId: user.uid };
  } catch (error: any) {
    // DIAGNOSTIC: Temporarily comment out logging the full error object
    // console.error(`[handleRegister] Full error object for email ${email}:`, error);
    console.error(`[handleRegister] Error during registration for email: ${email}. Code: ${error.code}, Message: ${error.message}`);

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
                errorMessage = 'Email/password sign-up is not enabled in Firebase. Please check Firebase console or contact support.';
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
  console.log('[handleLogin] Action started.');
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    console.log('[handleLogin] Email or password missing.');
    return { success: false, message: 'Email and password are required.' };
  }

  if (!auth) {
    console.error("[handleLogin] Firebase auth service is not initialized. This is a critical server-side issue.");
    return { success: false, message: 'Authentication service is unavailable. Please try again later or contact support.' };
  }

  try {
    console.log(`[handleLogin] Attempting to sign in with email: ${email}`);
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    console.log(`[handleLogin] User signed in successfully. UID: ${userCredential.user.uid}`);
    return { success: true, userId: userCredential.user.uid };
  } catch (error: any) {
    // DIAGNOSTIC: Temporarily comment out logging the full error object
    // console.error(`[handleLogin] Full error object for email ${email}:`, error);
    console.error(`[handleLogin] Error during login for email: ${email}. Code: ${error.code}, Message: ${error.message}`);
    let errorMessage = 'Login failed. Please check your credentials and try again.';
     if (error.code) {
        switch (error.code) {
            case 'auth/invalid-credential': 
                errorMessage = 'Invalid email or password. Please try again.';
                break;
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
  console.log('[handleLogout] Action started.');
  if (!auth) {
    console.error("[handleLogout] Firebase auth service is not initialized. This is a critical server-side issue.");
    return { success: false, message: 'Authentication service is unavailable.' };
  }
  try {
    console.log('[handleLogout] Attempting to sign out.');
    await firebaseSignOut(auth);
    console.log('[handleLogout] User signed out successfully.');
    return { success: true };
  } catch (error: any) {
    // DIAGNOSTIC: Temporarily comment out logging the full error object
    // console.error(`[handleLogout] Full error object:`, error);
    console.error(`[handleLogout] Error during logout. Code: ${error.code}, Message: ${error.message}`);
    let errorMessage = 'Logout failed due to an unexpected error.';
    if (error.message && typeof error.message === 'string') {
      errorMessage = `Logout failed: ${error.message}`;
    } else if (error.code) {
      errorMessage = `Logout failed (Code: ${error.code}). Please try again.`;
    }
    return { success: false, message: errorMessage };
  }
}
