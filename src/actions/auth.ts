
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

  // Check if Firebase services are available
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

    // Create an initial empty business profile for the new user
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
    console.error(`[handleRegister] Error during registration for email: ${email}. Code: ${error.code}, Message: ${error.message}`, error);

    let errorMessage = 'Registration failed. Please try again.';
    if (error.code) { // Firebase errors often have a code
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
                errorMessage = 'Email/password sign-up is not enabled. Please contact support.';
                break;
            default:
                errorMessage = `An error occurred during registration (Code: ${error.code}). Please try again.`;
        }
    } else if (error.message) {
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
    console.error(`[handleLogin] Error during login for email: ${email}. Code: ${error.code}, Message: ${error.message}`);
    let errorMessage = 'Login failed. Please check your credentials and try again.';
     if (error.code) {
        switch (error.code) {
            case 'auth/invalid-credential':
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
    } else if (error.message) {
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
    console.error(`[handleLogout] Error during logout. Code: ${error.code}, Message: ${error.message}`);
    // Ensure a serializable message is returned
    let message = 'Logout failed due to an unexpected error.';
    if (typeof error.message === 'string') {
      message = error.message;
    }
    return { success: false, message: message };
  }
}
