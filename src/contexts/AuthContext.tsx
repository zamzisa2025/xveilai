
// src/contexts/AuthContext.tsx
"use client";

import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import type { ReactNode} from 'react';
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation'; // No need for usePathname if using window.location.pathname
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

  // Effect 1: Subscribe to Firebase auth state changes
  useEffect(() => {
    console.log('[[AuthContext]] Effect 1: Subscribing to onAuthStateChanged.');
    if (!auth) {
      console.error('[[AuthContext]] CRITICAL: Firebase auth object is NOT available in Effect 1. Firebase might not have initialized correctly.');
      setLoading(false); // Avoid eternal loading
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUserInternal) => {
      console.log('[[AuthContext]] onAuthStateChanged raw event triggered. User:', firebaseUserInternal ? firebaseUserInternal.uid : 'null');
      setUser(firebaseUserInternal);
      // If user logs out, clear profile immediately
      if (!firebaseUserInternal) {
        console.log('[[AuthContext]] User logged out (firebaseUserInternal is null), clearing businessProfile.');
        setBusinessProfile(null);
      }
      // Crucially, set loading to false AFTER user state is updated.
      setLoading(false); 
      console.log('[[AuthContext]] Auth state determined. setLoading(false). User state is now:', firebaseUserInternal ? firebaseUserInternal.uid : 'null');
    }, (error) => {
      console.error('[[AuthContext]] Error in onAuthStateChanged listener subscription:', error);
      setUser(null);
      setBusinessProfile(null);
      setLoading(false);
    });

    return () => {
      console.log('[[AuthContext]] Effect 1: Unsubscribing from onAuthStateChanged.');
      unsubscribe();
    };
  }, []); // Empty dependency array: runs once on mount to subscribe

  // Effect 2: Handle redirection and business profile fetching based on user and loading state
  useEffect(() => {
    // Use a local variable for currentPath to ensure it's fresh for each run of this effect
    const currentPath = window.location.pathname;
    console.log(`[[AuthContext]] Effect 2: Redirection/Profile Check. User: ${user ? user.uid : 'null'}, Loading: ${loading}, Path: ${currentPath}, Profile Loaded: ${!!businessProfile}`);

    if (loading) {
      console.log('[[AuthContext]] Effect 2: Still loading auth state, no redirection or profile fetch.');
      return; // Don't do anything if initial auth check is not complete
    }

    if (user) { // User is logged in (and not loading)
      // Fetch business profile if user exists and profile isn't loaded or doesn't match current user
      // This check prevents re-fetching if profile is already loaded for the current user
      if (!businessProfile || businessProfile.id !== user.uid) {
        console.log(`[[AuthContext]] Effect 2: User ${user.uid} logged in. Profile not loaded or mismatched (Profile ID: ${businessProfile?.id}). Fetching profile...`);
        getBusinessProfileAction().then(profile => {
          if (profile) {
            console.log('[[AuthContext]] Effect 2: Business profile fetched successfully:', profile);
            setBusinessProfile(profile);
          } else {
            console.log('[[AuthContext]] Effect 2: No business profile found after fetch for user:', user.uid);
            setBusinessProfile(null); 
          }
        }).catch(error => {
          console.error("[[AuthContext]] Effect 2: Error fetching profile:", error);
          setBusinessProfile(null);
        });
      }

      // Redirect if on login/register page
      if (currentPath === '/login' || currentPath === '/register') {
        console.log(`[[AuthContext]] Effect 2: User is logged IN and on ${currentPath}. Redirecting to /dashboard.`);
        router.push('/dashboard');
      }
    } else { // User is logged out (user is null and not loading)
      const unprotectedRoutes = ['/', '/login', '/register'];
      // Check if currentPath is defined, not an unprotected route, and not an internal Next.js path
      if (currentPath && !unprotectedRoutes.includes(currentPath) && !currentPath.startsWith('/_next/')) {
        console.log(`[[AuthContext]] Effect 2: User is logged OUT and on protected route ${currentPath}. Redirecting to /login.`);
        router.push('/login');
      }
    }
  }, [user, loading, router, businessProfile]); // Added businessProfile to re-evaluate if it changes externally.

  const fetchBusinessProfileManually = useCallback(async () => {
    console.log('[[AuthContext]] fetchBusinessProfileManually called.');
    if (user && db) {
      setLoading(true); // Indicate loading during manual fetch
      try {
        const profile = await getBusinessProfileAction();
        setBusinessProfile(profile);
        if(profile) console.log('[[AuthContext]] Manual profile fetch SUCCESSFUL:', profile);
        else console.log('[[AuthContext]] Manual profile fetch returned NO profile.');
      } catch (error) {
        console.error("[[AuthContext]] Error fetching business profile manually:", error);
        setBusinessProfile(null);
      } finally {
        setLoading(false);
      }
    } else {
      if(!user) console.log('[[AuthContext]] No user, cannot fetch profile manually.');
      if(!db) console.error('[[AuthContext]] Firestore DB not available for manual profile fetch.');
    }
  }, [user]); // Depends on user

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
