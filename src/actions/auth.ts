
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
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { success: false, message: 'Email and password are required.' };
  }

  if (!auth) {
    console.error("[handleRegister] Firebase auth service is not initialized.");
    return { success: false, message: 'Authentication service is unavailable. Please try again later.' };
  }
  if (!db) {
    console.error("[handleRegister] Firebase Firestore service is not initialized.");
    return { success: false, message: 'Database service is unavailable. User profile cannot be created.' };
  }

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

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
    await setDoc(doc(db, 'businessProfiles', user.uid), initialProfile);

    return { success: true, userId: user.uid };
  } catch (error: any) {
    console.error(`[handleRegister] Full error object for email ${email}:`, error);
    console.error(`[handleRegister] Error during registration for email: ${email}. Code: ${error.code}, Message: ${error.message}`);

    let errorMessage = 'Registration failed. Please try again.';
    if (error.code) {
        switch (error.code) {
            case 'auth/email-already-in-use':
                errorMessage = 'This email address is already in use. Please try a different email or login.';
                break;
            case 'auth/weak-password':
                errorMessage = 'The password is too weak. Please use a stronger password.';
                break;
            case 'auth/invalid-email':
                errorMessage = 'The email address is not valid. Please check and try again.';
                break;
            case 'auth/operation-not-allowed':
                errorMessage = 'Email/password sign-up is not enabled in Firebase. Please contact support or check Firebase console.';
                break;
            default:
                errorMessage = `An error occurred during registration (Code: ${error.code}). Please try again.`;
        }
    } else if (error.message && typeof error.message === 'string') {
        errorMessage = `Registration failed: ${error.message}`;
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
    return { success: false, message: 'Authentication service is unavailable. Please try again later.' };
  }

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { success: true, userId: userCredential.user.uid };
  } catch (error: any) {
    console.error(`[handleLogin] Full error object for email ${email}:`, error);
    console.error(`[handleLogin] Error during login for email: ${email}. Code: ${error.code}, Message: ${error.message}`);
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
            default:
                errorMessage = `An error occurred during login (Code: ${error.code}). Please try again.`;
        }
    } else if (error.message && typeof error.message === 'string') {
        errorMessage = `Login failed: ${error.message}`;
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
  } catch (error: any) {
    console.error(`[handleLogout] Full error object:`, error);
    console.error(`[handleLogout] Error during logout. Code: ${error.code}, Message: ${error.message}`);
    let errorMessage = 'Logout failed due to an unexpected error.';
    if (error.message && typeof error.message === 'string') {
      errorMessage = error.message;
    } else if (error.code) {
      errorMessage = `Logout failed (Code: ${error.code}). Please try again.`;
    }
    return { success: false, message: errorMessage };
  }
}
