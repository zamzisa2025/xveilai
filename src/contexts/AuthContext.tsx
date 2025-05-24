
// src/contexts/AuthContext.tsx
"use client";

import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import type { ReactNode} from 'react';
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation'; // Use usePathname
import { auth, db } from '@/lib/firebase/firebase';
import type { BusinessProfile } from '@/types';
import { getBusinessProfile as getBusinessProfileAction } from '@/actions/profile';

interface AuthContextType {
  user: FirebaseUser | null;
  loading: boolean;
  businessProfile: BusinessProfile | null;
  fetchBusinessProfile: () => Promise<void>;
  setBusinessProfileState: (profile: BusinessProfile | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  console.log('[[AuthContext]] AuthProvider component rendering / re-rendering...');
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true); // Initialize loading to true
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const router = useRouter();
  const pathname = usePathname(); // Get current pathname

  // Effect 1: Subscribe to Firebase auth state changes and fetch profile
  useEffect(() => {
    console.log('[[AuthContext]] Effect 1: Subscribing to onAuthStateChanged.');
    if (!auth) {
      console.error('[[AuthContext]] CRITICAL: Firebase auth object is NOT available. Firebase might not have initialized.');
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUserInternal) => {
      console.log('[[AuthContext]] onAuthStateChanged TRIGGERED. Firebase user:', firebaseUserInternal ? firebaseUserInternal.uid : 'null');
      setUser(firebaseUserInternal);

      if (firebaseUserInternal) {
        console.log('[[AuthContext]] User is present. Fetching business profile...');
        try {
          const profile = await getBusinessProfileAction();
          setBusinessProfile(profile);
          if (profile) console.log('[[AuthContext]] Business profile fetched:', profile);
          else console.log('[[AuthContext]] No business profile found.');
        } catch (error) {
          console.error("[[AuthContext]] Error fetching business profile in onAuthStateChanged:", error);
          setBusinessProfile(null);
        }
      } else {
        console.log('[[AuthContext]] User is null, clearing businessProfile.');
        setBusinessProfile(null);
      }
      setLoading(false);
      console.log('[[AuthContext]] Effect 1: setLoading(false). User state is now:', firebaseUserInternal ? firebaseUserInternal.uid : 'null', 'Loading is now false.');
    }, (error) => {
      console.error('[[AuthContext]] Error in onAuthStateChanged listener:', error);
      setUser(null);
      setBusinessProfile(null);
      setLoading(false);
    });

    return () => {
      console.log('[[AuthContext]] Effect 1: Unsubscribing from onAuthStateChanged.');
      unsubscribe();
    };
  }, []); // Empty dependency array: runs once on mount to subscribe

  // Effect 2: Handle redirection based on user, loading state, and pathname
  useEffect(() => {
    console.log(`[[AuthContext]] Effect 2: Redirection Check. Path: ${pathname}, User: ${user ? user.uid : 'null'}, Loading: ${loading}`);

    if (loading) {
      console.log('[[AuthContext]] Effect 2: Still loading auth state, no redirection.');
      return;
    }

    const unprotectedRoutes = ['/', '/login', '/register']; // Add any other public routes

    if (user) { // User is logged in
      console.log(`[[AuthContext]] Effect 2: User ${user.uid} IS LOGGED IN.`);
      if (pathname === '/login' || pathname === '/register') {
        console.log(`[[AuthContext]] Effect 2: User IS LOGGED IN and on ${pathname}. !!! ATTEMPTING REDIRECT TO /dashboard !!!.`);
        router.push('/dashboard');
        console.log(`[[AuthContext]] Effect 2: router.push('/dashboard') CALLED.`); // ADDED THIS LOG
      } else {
        console.log(`[[AuthContext]] Effect 2: User IS LOGGED IN and on a valid page (${pathname}). No redirect needed from login/register.`);
      }
    } else { // User is logged out (user is null and not loading)
      console.log(`[[AuthContext]] Effect 2: User IS LOGGED OUT.`);
      if (pathname && !unprotectedRoutes.includes(pathname) && !pathname.startsWith('/_next/')) {
        console.log(`[[AuthContext]] Effect 2: User IS LOGGED OUT and on protected route ${pathname}. !!! ATTEMPTING REDIRECT TO /login !!!.`);
        router.push('/login');
        console.log(`[[AuthContext]] Effect 2: router.push('/login') CALLED.`); // ADDED THIS LOG
      } else {
        console.log(`[[AuthContext]] Effect 2: User IS LOGGED OUT and on an unprotected page (${pathname}) or Next.js internal path. No redirect needed to login.`);
      }
    }
  }, [user, loading, router, pathname]); // Re-run when user, loading, or pathname changes

  const fetchBusinessProfileManually = useCallback(async () => {
    console.log('[[AuthContext]] fetchBusinessProfileManually called.');
    if (user && db) {
      try {
        const profile = await getBusinessProfileAction();
        setBusinessProfile(profile);
        if(profile) console.log('[[AuthContext]] Manual profile fetch SUCCESSFUL:', profile);
        else console.log('[[AuthContext]] Manual profile fetch returned NO profile.');
      } catch (error) {
        console.error("[[AuthContext]] Error fetching business profile manually:", error);
        setBusinessProfile(null);
      }
    } else {
      if(!user) console.log('[[AuthContext]] No user, cannot fetch profile manually.');
      if(!db) console.error('[[AuthContext]] Firestore DB not available for manual profile fetch.');
    }
  }, [user]);

  const setBusinessProfileState = useCallback((profile: BusinessProfile | null) => {
    console.log('[[AuthContext]] setBusinessProfileState called with:', profile ? 'Profile data' : 'null');
    setBusinessProfile(profile);
  }, []);

  console.log('[[AuthContext]] AuthProvider returning Provider. Current state: loading =', loading, 'user =', user ? user.uid : 'null');

  return (
    <AuthContext.Provider value={{ user, loading, businessProfile, fetchBusinessProfile: fetchBusinessProfileManually, setBusinessProfileState }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    console.error('[[AuthContext]] CRITICAL: useAuth must be used within an AuthProvider. Context is undefined.');
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
