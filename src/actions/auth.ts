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
    return { success: false, message: error.message || 'Registration failed.' };
  }
}

export async function handleLogin(formData: FormData): Promise<AuthResult> {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { success: false, message: 'Email and password are required.' };
  }

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { success: true, userId: userCredential.user.uid };
  } catch (error: any) {
    return { success: false, message: error.message || 'Login failed.' };
  }
}

export async function handleLogout(): Promise<AuthResult> {
  try {
    await firebaseSignOut(auth);
    return { success: true };
  } catch (error: any) {
    return { success: false, message: error.message || 'Logout failed.' };
  }
}
