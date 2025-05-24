
"use client";

import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import type { ReactNode } from 'react';
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase/firebase'; // db is not directly needed here anymore
import type { BusinessProfile } from '@/types';
import { getBusinessProfile as getBusinessProfileAction } from '@/actions/profile';

interface AuthContextType {
  user: FirebaseUser | null;
  loading: boolean;
  businessProfile: BusinessProfile | null;
  fetchBusinessProfile: (userId?: string) => Promise<void>;
  setBusinessProfileState: (profile: BusinessProfile | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  console.log('[[AuthContext_V7]] AuthProvider component rendering...');
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const router = useRouter();

  const fetchBusinessProfileCallback = useCallback(async (currentUserId?: string) => {
    if (!currentUserId) {
      console.log('[[AuthContext_V7_fetchBusinessProfile]] No currentUserId, clearing profile.');
      setBusinessProfile(null);
      return;
    }
    console.log(`[[AuthContext_V7_fetchBusinessProfile]] Attempting to fetch profile for UID: ${currentUserId}`);
    try {
      const profile = await getBusinessProfileAction(currentUserId);
      console.log('[[AuthContext_V7_fetchBusinessProfile]] Profile fetched:', profile ? `Exists (Name: ${profile?.name})` : 'Null');
      setBusinessProfile(profile);
    } catch (error) {
      console.error('[[AuthContext_V7_fetchBusinessProfile]] Error fetching profile:', error);
      setBusinessProfile(null);
    }
  }, []);

  const setBusinessProfileState = useCallback((profile: BusinessProfile | null) => {
    console.log('[[AuthContext_V7_setBusinessProfileState]] Setting profile to:', profile ? 'Exists' : 'Null');
    setBusinessProfile(profile);
  }, []);

  useEffect(() => {
    console.log('[[AuthContext_V7_Effect]] Subscribing to onAuthStateChanged.');
    if (!auth) {
      console.error('[[AuthContext_V7_Effect]] CRITICAL: Firebase auth object is NOT available.');
      setLoading(false); // Stop loading if auth isn't even available
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      const currentPathname = window.location.pathname; // Get fresh pathname each time
      console.log(`[[AuthContext_V7_onAuthStateChanged]] TRIGGERED. User from Firebase: ${firebaseUser ? firebaseUser.uid : 'null'}. Current Path: ${currentPathname}`);
      
      setUser(firebaseUser); // Update user state first

      if (firebaseUser) {
        console.log('[[AuthContext_V7_onAuthStateChanged]] User detected by onAuthStateChanged.');
        await fetchBusinessProfileCallback(firebaseUser.uid); // Fetch profile

        // Check for redirect AFTER user state is set and profile is fetched (or attempted)
        if (currentPathname === '/login' || currentPathname === '/register') {
          console.log(`[[AuthContext_V7_onAuthStateChanged]] User logged in and on login/register page. REDIRECTING to /dashboard.`);
          router.push('/dashboard');
          console.log(`[[AuthContext_V7_onAuthStateChanged]] router.push('/dashboard') CALLED for logged-in user.`);
        }
      } else {
        console.log('[[AuthContext_V7_onAuthStateChanged]] No user detected by onAuthStateChanged, clearing business profile.');
        setBusinessProfile(null);
        const unprotectedRoutes = ['/', '/login', '/register']; // Define your public routes

        // Check if currentPathname exists and is a string before calling .startsWith or .includes
        if (typeof currentPathname === 'string' && !unprotectedRoutes.includes(currentPathname) && !currentPathname.startsWith('/_next/')) {
            console.log(`[[AuthContext_V7_onAuthStateChanged]] User logged out and on protected page ${currentPathname}. REDIRECTING to /login.`);
            router.push('/login');
            console.log(`[[AuthContext_V7_onAuthStateChanged]] router.push('/login') CALLED for logged out user.`);
        }
      }
      setLoading(false); // Set loading to false after all auth logic for this event is done
      console.log(`[[AuthContext_V7_onAuthStateChanged]] Auth state processed. User: ${firebaseUser ? firebaseUser.uid : 'null'}, Loading: false.`);
    });

    return () => {
      console.log('[[AuthContext_V7_Effect]] Unsubscribing from onAuthStateChanged.');
      unsubscribe();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router, fetchBusinessProfileCallback]); // Dependencies for the main effect

  console.log(`[[AuthContext_V7]] AuthProvider returning Provider. Current state: loading=${loading}, user=${user ? user.uid : 'null'}`);
  return (
    <AuthContext.Provider value={{ user, loading, businessProfile, fetchBusinessProfile: fetchBusinessProfileCallback, setBusinessProfileState }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    console.error('[[AuthContext_V7_useAuth]] useAuth must be used within an AuthProvider');
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
