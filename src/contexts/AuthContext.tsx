
// src/contexts/AuthContext.tsx
"use client";

import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import type { ReactNode} from 'react';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { auth, db } from '@/lib/firebase/firebase';
import { doc, getDoc } from 'firebase/firestore';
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
  // const pathname = usePathname(); // We'll use window.location.pathname inside onAuthStateChanged for accuracy

  useEffect(() => {
    console.log('[[AuthContext]] useEffect for onAuthStateChanged is RUNNING (should be once on mount).');

    if (!auth) {
      console.error('[[AuthContext]] CRITICAL: Firebase auth object is NOT available. Firebase might not have initialized correctly.');
      setLoading(false); // Allow app to proceed if Firebase auth is broken, to avoid eternal loading
      return;
    }
    console.log('[[AuthContext]] Firebase auth object IS available. Subscribing to onAuthStateChanged.');

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      // Use window.location.pathname to get the most current path at the time of this callback execution
      const currentPath = window.location.pathname;
      console.log('[[AuthContext]] onAuthStateChanged TRIGGERED. Firebase user:', firebaseUser ? firebaseUser.uid : 'null', 'Current window.location.pathname:', currentPath);
      
      setUser(firebaseUser); // Update user state first

      if (firebaseUser) {
        console.log('[[AuthContext]] User IS authenticated. Attempting to fetch business profile for UID:', firebaseUser.uid);
        try {
          const profile = await getBusinessProfileAction();
          if (profile) {
            console.log('[[AuthContext]] Business profile FOUND via action:', profile);
            setBusinessProfile(profile);
          } else {
            // Fallback or initial profile setup might have happened in handleRegister
            // This ensures if it exists, we load it.
            const profileRef = doc(db, 'businessProfiles', firebaseUser.uid);
            const docSnap = await getDoc(profileRef);
            if (docSnap.exists()) {
              console.log('[[AuthContext]] Business profile FOUND via direct getDoc after action returned null:', docSnap.data());
              setBusinessProfile({ id: docSnap.id, ...docSnap.data() } as BusinessProfile);
            } else {
              console.log('[[AuthContext]] NO business profile document found for user (after action and direct getDoc):', firebaseUser.uid);
              setBusinessProfile(null);
            }
          }
        } catch (error) {
          console.error("[[AuthContext]] Error fetching business profile in onAuthStateChanged:", error);
          setBusinessProfile(null);
        }
        
        // --- REDIRECTION LOGIC for LOGGED-IN USER ---
        if (currentPath === '/login' || currentPath === '/register') {
          console.log(`[[AuthContext]] User logged IN and on ${currentPath}. Redirecting to /dashboard.`);
          router.push('/dashboard');
        }
      } else {
        console.log('[[AuthContext]] No user (null) from onAuthStateChanged, clearing business profile.');
        setBusinessProfile(null);
        // --- REDIRECTION LOGIC for LOGGED-OUT USER ---
        const unprotectedRoutes = ['/', '/login', '/register']; 
        if (!unprotectedRoutes.includes(currentPath) && !currentPath.startsWith('/_next/')) {
             console.log(`[[AuthContext]] User logged OUT and on protected route ${currentPath}. Redirecting to /login.`);
             router.push('/login');
        }
      }
      console.log('[[AuthContext]] Setting loading to FALSE after all onAuthStateChanged logic (user set, profile fetched/cleared, redirects attempted).');
      setLoading(false); // Set loading to false AFTER all async ops and state updates within this callback
    }, (error) => {
      console.error('[[AuthContext]] Error in onAuthStateChanged listener subscription itself:', error);
      setUser(null);
      setBusinessProfile(null);
      setLoading(false);
    });

    return () => {
      console.log('[[AuthContext]] Unsubscribing from onAuthStateChanged.');
      unsubscribe();
    };
  // router is stable, so this effect essentially runs once on mount and cleans up on unmount.
  // We read currentPath inside the callback to avoid issues with stale `pathname` from the outer scope.
  }, [router]);

  const fetchBusinessProfileManually = async () => {
    console.log('[[AuthContext]] fetchBusinessProfileManually called.');
    if (user && db) {
      // setLoading(true); // Potentially show loading if manual fetch is slow
      console.log('[[AuthContext]] User exists, fetching profile manually for UID:', user.uid);
      try {
        const profile = await getBusinessProfileAction();
        if (profile) {
          console.log('[[AuthContext]] Manual profile fetch SUCCESSFUL:', profile);
          setBusinessProfile(profile);
        } else {
          console.log('[[AuthContext]] Manual profile fetch returned NO profile.');
          setBusinessProfile(null);
        }
      } catch (error) {
        console.error("[[AuthContext]] Error fetching business profile manually:", error);
        setBusinessProfile(null);
      } finally {
        // setLoading(false);
      }
    } else {
      if (!user) console.log('[[AuthContext]] No user, cannot fetch profile manually.');
      if (!db) console.error('[[AuthContext]] Firestore DB not available for manual profile fetch.');
      setBusinessProfile(null);
      // if(loading) setLoading(false); 
    }
  };

  const setBusinessProfileState = (profile: BusinessProfile | null) => {
    console.log('[[AuthContext]] setBusinessProfileState called with:', profile ? 'Profile data' : 'null');
    setBusinessProfile(profile);
  };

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
