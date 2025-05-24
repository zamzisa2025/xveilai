
"use client";

import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged }  from 'firebase/auth';
import type { ReactNode } from 'react';
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation'; // Use next/navigation
import { auth } from '@/lib/firebase/firebase';
import type { BusinessProfile } from '@/types';
import { getBusinessProfile as getBusinessProfileAction } from '@/actions/profile';

interface AuthContextType {
  user: FirebaseUser | null;
  loading: boolean;
  businessProfile: BusinessProfile | null;
  fetchBusinessProfile: (userId?: string) => Promise<void>; // Allow optional userId
  setBusinessProfileState: (profile: BusinessProfile | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  console.log('[[AuthContext]] AuthProvider rendering...');
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const router = useRouter();

  const fetchBusinessProfileCallback = useCallback(async (currentUserId?: string) => {
    if (!currentUserId) {
      console.log('[[AuthContext_fetchBusinessProfile]] No currentUserId provided, skipping profile fetch.');
      setBusinessProfile(null); // Ensure profile is cleared if no user
      return;
    }
    console.log(`[[AuthContext_fetchBusinessProfile]] Attempting to fetch profile for UID: ${currentUserId}`);
    try {
      const profile = await getBusinessProfileAction(currentUserId);
      console.log('[[AuthContext_fetchBusinessProfile]] Profile fetched:', profile ? 'Exists' : 'Null');
      setBusinessProfile(profile);
    } catch (error) {
      console.error('[[AuthContext_fetchBusinessProfile]] Error fetching profile:', error);
      setBusinessProfile(null);
    }
  }, []);

  const setBusinessProfileState = useCallback((profile: BusinessProfile | null) => {
    console.log('[[AuthContext_setBusinessProfileState]] Setting profile to:', profile ? 'Exists' : 'Null');
    setBusinessProfile(profile);
  }, []);

  useEffect(() => {
    console.log('[[AuthContext_useEffect]] Subscribing to onAuthStateChanged.');
    if (!auth) {
      console.error('[[AuthContext_useEffect]] CRITICAL: Firebase auth object is NOT available. Cannot subscribe.');
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log('[[AuthContext_onAuthStateChanged]] TRIGGERED. User from Firebase:', firebaseUser ? firebaseUser.uid : 'null');
      setUser(firebaseUser);

      if (firebaseUser) {
        await fetchBusinessProfileCallback(firebaseUser.uid);
      } else {
        setBusinessProfile(null); // Clear profile on logout
      }
      
      setLoading(false); // Set loading false AFTER user state & profile are potentially updated
      console.log(`[[AuthContext_onAuthStateChanged]] State updated: user=${firebaseUser ? firebaseUser.uid : 'null'}, loading=false`);

      // Perform redirect logic immediately after auth state is known
      // This ensures we use the latest state values directly
      const currentPath = window.location.pathname; 
      console.log(`[[AuthContext_onAuthStateChanged_RedirectLogic]] User: ${firebaseUser ? firebaseUser.uid : 'null'}, Path: ${currentPath}`);

      if (firebaseUser) {
        // User IS logged in
        if (currentPath === '/login' || currentPath === '/register') {
          console.log(`[[AuthContext_onAuthStateChanged_RedirectLogic]] User logged in, on ${currentPath}. Redirecting to /dashboard.`);
          router.push('/dashboard');
        } else {
          console.log(`[[AuthContext_onAuthStateChanged_RedirectLogic]] User logged in, on ${currentPath}. No redirect from login/register needed.`);
        }
      } else {
        // User IS logged out
        const unprotectedRoutes = ['/', '/login', '/register'];
        if (!unprotectedRoutes.includes(currentPath) && !currentPath.startsWith('/_next/')) {
          console.log(`[[AuthContext_onAuthStateChanged_RedirectLogic]] User logged out, on protected page ${currentPath}. Redirecting to /login.`);
          router.push('/login');
        } else {
           console.log(`[[AuthContext_onAuthStateChanged_RedirectLogic]] User logged out, on unprotected page ${currentPath}. No redirect to login needed.`);
        }
      }
    }, (error) => {
      console.error('[[AuthContext_onAuthStateChanged]] Error in listener:', error);
      setUser(null);
      setBusinessProfile(null);
      setLoading(false);
    });

    return () => {
      console.log('[[AuthContext_useEffect]] Unsubscribing from onAuthStateChanged.');
      unsubscribe();
    };
  }, [router, fetchBusinessProfileCallback]); // router is stable, fetchBusinessProfileCallback is memoized

  console.log('[[AuthContext]] AuthProvider returning Provider. Current state: loading=', loading, 'user=', user ? user.uid : 'null');
  return (
    <AuthContext.Provider value={{ user, loading, businessProfile, fetchBusinessProfile: fetchBusinessProfileCallback, setBusinessProfileState }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    console.error('[[AuthContext_useAuth]] useAuth must be used within an AuthProvider');
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
