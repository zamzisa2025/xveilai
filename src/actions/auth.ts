
'use server';

import { getAuth } from 'firebase-admin/auth';
import { adminApp } from '@/lib/firebase/server'; // Use server-side admin app
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/firebase'; // Client-side db for doc refs
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut as firebaseSignOut, sendEmailVerification, sendPasswordResetEmail } from 'firebase/auth';
import { auth as clientAuth } from '@/lib/firebase/firebase'; // Client-side auth
import type { BusinessProfile } from '@/types';

export interface AuthResult {
  success: boolean;
  message?: string;
  userId?: string;
}

// Hardcoded list of admin emails
const ADMIN_EMAILS = ['ovaldaze@gmail.com', 'stiankruger@gmail.com'];

export async function ensureUserProfile(userId: string, email: string): Promise<{ success: boolean; message?: string }> {
  if (!db) {
    console.error("[ensureUserProfile] Firestore (db) is not initialized.");
    return { success: false, message: 'Database service is unavailable.' };
  }

  const profileRef = doc(db, 'businessProfiles', userId);

  try {
    const docSnap = await getDoc(profileRef);
    if (!docSnap.exists()) {
      console.log(`[ensureUserProfile] No profile found for UID: ${userId}. Creating new profile.`);
      const initialProfile: BusinessProfile & { isAdmin?: boolean } = {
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
        isAdmin: ADMIN_EMAILS.includes(email),
      };
      await setDoc(profileRef, initialProfile);
      console.log(`[ensureUserProfile] Initial profile created successfully for UID: ${userId}`);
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

  if (!clientAuth || !db) {
    console.error("[handleRegister] Firebase client auth or db service is not initialized.");
    return { success: false, message: 'Authentication or Database service is unavailable. Please try again later or contact support.' };
  }
  
  try {
    const userCredential = await createUserWithEmailAndPassword(clientAuth, email, password);
    const user = userCredential.user;

    if (!ADMIN_EMAILS.includes(email)) {
        await sendEmailVerification(user);
    }
    
    const profileResult = await ensureUserProfile(user.uid, user.email || '');
    if (!profileResult.success) {
      console.error(`[handleRegister] Failed to create initial profile, but user was created. UID: ${user.uid}. Error: ${profileResult.message}`);
    }
    
    await firebaseSignOut(clientAuth);

    return { success: true, message: 'Registration successful! Please check your email to verify your account before logging in.' };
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
    console.error(`[handleRegister] Registration error:`, error);
    return { success: false, message: errorMessage };
  }
}

export async function handleLogin(formData: FormData): Promise<AuthResult> {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { success: false, message: 'Email and password are required.' };
  }

  if (!clientAuth) {
    console.error("[handleLogin] Firebase client auth service is not initialized.");
    return { success: false, message: 'Authentication service is unavailable. Please try again later or contact support.' };
  }

  try {
    const userCredential = await signInWithEmailAndPassword(clientAuth, email, password);
    
    if (!userCredential.user.emailVerified && !ADMIN_EMAILS.includes(email)) {
        await firebaseSignOut(clientAuth);
        return { success: false, message: 'Your email is not verified. Please check your inbox for the verification link.' };
    }

    await ensureUserProfile(userCredential.user.uid, userCredential.user.email || '');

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

export async function handlePasswordReset(email: string): Promise<{ success: boolean; message: string }> {
  if (!email) {
    return { success: false, message: 'Please enter your email address.' };
  }
  if (!clientAuth) {
    return { success: false, message: 'Authentication service is unavailable.' };
  }
  try {
    await sendPasswordResetEmail(clientAuth, email);
    return { success: true, message: 'Password reset email sent! Please check your inbox.' };
  } catch (error: any) {
    let message = 'Failed to send password reset email. Please try again.';
    if(error.code === 'auth/user-not-found') {
      message = 'No user found with this email address.';
    }
    return { success: false, message };
  }
}

export async function handleLogout(): Promise<AuthResult> {
  if (!clientAuth) {
    console.error("[handleLogout] Firebase client auth service is not initialized.");
    return { success: false, message: 'Authentication service is unavailable.' };
  }
  try {
    await firebaseSignOut(clientAuth);
    return { success: true };
  } catch (error: any) {
    let errorMessage = "An unexpected error occurred during logout.";
    if (error.message) {
      errorMessage = error.message;
    }
    return { success: false, message: errorMessage };
  }
}
