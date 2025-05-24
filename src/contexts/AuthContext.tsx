
"use client";

import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged }  from 'firebase/auth';
import type { ReactNode } from 'react';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { auth, db } from '@/lib/firebase/firebase'; // db import added back
import type { BusinessProfile } from '@/types'; // type import added back
import { getBusinessProfile as getBusinessProfileAction } from '@/actions/profile'; // action import added back

interface AuthContextType {
  user: FirebaseUser | null;
  loading: boolean;
  businessProfile: BusinessProfile | null; // Re-added
  fetchBusinessProfile: () => Promise<void>; // Re-added
  setBusinessProfileState: (profile: BusinessProfile | null) => void; // Re-added
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  console.log('[[AuthContext_Simplified]] AuthProvider component rendering / re-rendering...');
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null); // Re-added
  const router = useRouter();
  const pathname = usePathname();

  const fetchBusinessProfile = async () => {
    console.log('[[AuthContext_Simplified]] fetchBusinessProfile called.');
    if (auth?.currentUser) { // Check if auth and currentUser are available
      const profile = await getBusinessProfileAction();
      console.log('[[AuthContext_Simplified]] Profile fetched in fetchBusinessProfile:', profile ? 'Exists' : 'Null');
      setBusinessProfile(profile);
    } else {
      console.log('[[AuthContext_Simplified]] No user, cannot fetch profile in fetchBusinessProfile.');
      setBusinessProfile(null);
    }
  };

  const setBusinessProfileState = (profile: BusinessProfile | null) => {
    console.log('[[AuthContext_Simplified]] setBusinessProfileState called with:', profile ? 'Exists' : 'Null');
    setBusinessProfile(profile);
  };


  useEffect(() => {
    console.log('[[AuthContext_Simplified]] useEffect for onAuthStateChanged is RUNNING.');
    if (!auth) {
      console.error('[[AuthContext_Simplified]] CRITICAL: Firebase auth object is NOT available in useEffect. This should not happen.');
      setLoading(false); // Stop loading if auth isn't there
      return;
    }
    console.log('[[AuthContext_Simplified]] Firebase auth object IS available. Subscribing to onAuthStateChanged.');

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUserInternal) => {
      console.log('[[AuthContext_Simplified]] onAuthStateChanged TRIGGERED. User ID from event:', firebaseUserInternal ? firebaseUserInternal.uid : 'null');
      setUser(firebaseUserInternal);

      if (firebaseUserInternal) {
        console.log('[[AuthContext_Simplified]] User is present in onAuthStateChanged. Attempting to fetch profile.');
        // Await profile fetch only if user is present
        const profile = await getBusinessProfileAction();
        console.log('[[AuthContext_Simplified]] Profile fetched in onAuthStateChanged:', profile ? 'Exists' : 'Null');
        setBusinessProfile(profile);
      } else {
        console.log('[[AuthContext_Simplified]] User is null in onAuthStateChanged, clearing businessProfile.');
        setBusinessProfile(null);
      }
      setLoading(false);
      console.log('[[AuthContext_Simplified]] setLoading(false) called after auth state processed. AuthContext user state is now:', firebaseUserInternal ? firebaseUserInternal.uid : 'null', 'Profile:', businessProfile ? 'Exists' : 'Null');
    }, (error) => {
      console.error('[[AuthContext_Simplified]] Error in onAuthStateChanged listener:', error);
      setUser(null);
      setBusinessProfile(null);
      setLoading(false);
    });

    return () => {
      console.log('[[AuthContext_Simplified]] Unsubscribing from onAuthStateChanged.');
      unsubscribe();
    };
  }, []); // Empty dependency array is correct for onAuthStateChanged subscription

  useEffect(() => {
    const clientAuthUser = auth ? auth.currentUser : 'auth_obj_missing';
    const clientAuthUserId = clientAuthUser && typeof clientAuthUser !== 'string' ? clientAuthUser.uid : 'null_or_auth_obj_missing';
    console.log(`[[AuthContext_Simplified]] Redirection Check: Path: ${pathname}, AuthContext.user (state): ${user ? user.uid : 'null'}, clientAuth.currentUser: ${clientAuthUserId}, Loading: ${loading}`);

    if (loading) {
      console.log('[[AuthContext_Simplified]] Still loading, no redirection.');
      return;
    }

    const unprotectedRoutes = ['/', '/login', '/register'];

    if (user) { 
      console.log(`[[AuthContext_Simplified]] AuthContext state user ${user.uid} IS DETECTED.`);
      if (pathname === '/login' || pathname === '/register') {
        console.log(`[[AuthContext_Simplified]] User on login/register page. REDIRECTING to /dashboard.`);
        router.push('/dashboard');
        console.log(`[[AuthContext_Simplified]] router.push('/dashboard') CALLED.`);
      }
    } else { 
      console.log('[[AuthContext_Simplified]] AuthContext state user IS NULL.');
      if (!unprotectedRoutes.includes(pathname) && !pathname.startsWith('/_next/')) {
        console.log(`[[AuthContext_Simplified]] User on protected page ${pathname}. REDIRECTING to /login.`);
        router.push('/login');
        console.log(`[[AuthContext_Simplified]] router.push('/login') CALLED.`);
      }
    }
  }, [user, loading, router, pathname]);

  return (
    <AuthContext.Provider value={{ user, loading, businessProfile, fetchBusinessProfile, setBusinessProfileState }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    console.error('[[AuthContext_Simplified]] useAuth must be used within an AuthProvider');
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
