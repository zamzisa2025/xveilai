
'use server';

import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db, auth as clientAuth } from '@/lib/firebase/firebase'; // Use client-side instances
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut as firebaseSignOut, 
  sendEmailVerification, 
  sendPasswordResetEmail 
} from 'firebase/auth';
import type { BusinessProfile } from '@/types';
import { redirect } from 'next/navigation';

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

    // Always send verification email to all users upon registration.
    await sendEmailVerification(user);
    
    // Ensure the profile exists, flagging admins
    const profileResult = await ensureUserProfile(user.uid, user.email || '');
    if (!profileResult.success) {
      // This is a soft fail; the user is created, but the profile might be missing.
      // Log this for debugging but don't fail the whole registration.
      console.error(`[handleRegister] Failed to create initial profile, but user was created. UID: ${user.uid}. Error: ${profileResult.message}`);
    }
    
    // Sign the user out immediately after registration.
    // They must log in, and non-admins must verify their email first.
    await firebaseSignOut(clientAuth);

    const successMessage = 'Registration successful! Please check your email to verify your account before logging in.';

    return { success: true, message: successMessage };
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
    const user = userCredential.user;
    
    // Check if the user is an admin
    const isAdmin = ADMIN_EMAILS.includes(email);

    // If they are an admin and their email is not verified, send the verification email now.
    if (isAdmin && !user.emailVerified) {
        await sendEmailVerification(user);
        // This is a special case for admins, so we return a specific message for the toast notification.
        return { 
          success: true, 
          userId: user.uid, 
          message: "Login successful! As your email was not verified, a new verification link has been sent." 
        };
    }
    
    // For non-admins, enforce email verification
    if (!user.emailVerified && !isAdmin) {
        await firebaseSignOut(clientAuth); // Sign them out
        return { success: false, message: 'Your email is not verified. Please check your inbox for the verification link.' };
    }

    // Ensure profile exists on login as well (good for first-time Google sign-ins etc.)
    await ensureUserProfile(user.uid, user.email || '');

  } catch (error: any) {
    let errorMessage = 'Login failed. Please check your credentials and try again.';
     if (error.code) {
        switch (error.code) {
            case 'auth/invalid-credential': // This is the new V9 code for wrong password or user not found
            case 'auth/user-not-found': // Kept for backward compatibility if needed
            case 'auth/wrong-password': // Kept for backward compatibility if needed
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
  
  // This will only be reached on a successful login
  return { success: true };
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
