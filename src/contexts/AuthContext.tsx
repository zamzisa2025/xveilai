
// src/contexts/AuthContext.tsx
"use client";

import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import type { ReactNode} from 'react';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation'; // Import useRouter and usePathname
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
  const pathname = usePathname();

  useEffect(() => {
    console.log('[[AuthContext]] useEffect for onAuthStateChanged is RUNNING. Current pathname:', pathname);

    if (!auth) {
      console.error('[[AuthContext]] CRITICAL: Firebase auth object is NOT available. Firebase might not have initialized correctly.');
      setLoading(false);
      return;
    }
    console.log('[[AuthContext]] Firebase auth object IS available. Subscribing to onAuthStateChanged.');

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log('[[AuthContext]] onAuthStateChanged TRIGGERED. Firebase user:', firebaseUser ? firebaseUser.uid : 'null');
      setUser(firebaseUser);

      if (firebaseUser) {
        console.log('[[AuthContext]] User found. Attempting to fetch business profile for UID:', firebaseUser.uid);
        try {
          const profile = await getBusinessProfileAction();
          if (profile) {
            console.log('[[AuthContext]] Business profile FOUND via action:', profile);
            setBusinessProfile(profile);
          } else {
            const profileRef = doc(db, 'businessProfiles', firebaseUser.uid);
            const docSnap = await getDoc(profileRef);
            if (docSnap.exists()) {
              console.log('[[AuthContext]] Business profile FOUND via direct getDoc:', docSnap.data());
              setBusinessProfile({ id: docSnap.id, ...docSnap.data() } as BusinessProfile);
            } else {
              console.log('[[AuthContext]] NO business profile document found for user:', firebaseUser.uid);
              setBusinessProfile(null);
            }
          }
        } catch (error) {
          console.error("[[AuthContext]] Error fetching business profile in onAuthStateChanged:", error);
          setBusinessProfile(null);
        }
        // ---- REDIRECTION LOGIC FOR LOGGED-IN USER ----
        if (pathname === '/login' || pathname === '/register') {
          console.log(`[[AuthContext]] User is logged in and on ${pathname}. Redirecting to /dashboard.`);
          router.push('/dashboard');
        }
      } else {
        console.log('[[AuthContext]] No user (null) from onAuthStateChanged, clearing business profile.');
        setBusinessProfile(null);
        // ---- REDIRECTION LOGIC FOR LOGGED-OUT USER ----
        const unprotectedRoutes = ['/', '/login', '/register']; // Add any other public routes here
        // Check if the current path is NOT an unprotected route
        if (!unprotectedRoutes.includes(pathname)) {
            // Check if the path is not already a subpath of / (e.g. /#some_hash which usePathname would return as /)
            // and also it's not the dashboard trying to redirect itself if user is null
            if (pathname !== '/' && !pathname.startsWith('/_next/') && pathname !== '/dashboard') {
                 console.log(`[[AuthContext]] User is logged out and on protected route ${pathname}. Redirecting to /login.`);
                 router.push('/login');
            } else if (pathname === '/dashboard') { // Specifically handle dashboard if user becomes null
                 console.log(`[[AuthContext]] User is logged out and was on /dashboard. Redirecting to /login.`);
                 router.push('/login');
            }
        }
      }
      console.log('[[AuthContext]] Setting loading to FALSE after onAuthStateChanged logic.');
      setLoading(false);
    }, (error) => {
      console.error('[[AuthContext]] Error in onAuthStateChanged listener itself:', error);
      setLoading(false);
    });

    return () => {
      console.log('[[AuthContext]] Unsubscribing from onAuthStateChanged.');
      unsubscribe();
    };
  }, [pathname, router]); // Add pathname and router to dependency array

  const fetchBusinessProfileManually = async () => {
    console.log('[[AuthContext]] fetchBusinessProfileManually called.');
    if (user && db) { // Ensure db is available
      setLoading(true);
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
        setLoading(false);
      }
    } else {
      if (!user) console.log('[[AuthContext]] No user, cannot fetch profile manually.');
      if (!db) console.error('[[AuthContext]] Firestore DB not available for manual profile fetch.');
      setBusinessProfile(null);
      if(loading) setLoading(false); // Ensure loading is false if we can't fetch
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
