
"use client";

import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged, type Auth } from 'firebase/auth'; // Ensure Auth is imported
import type { ReactNode } from 'react';
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { auth, db } from '@/lib/firebase/firebase'; // db is needed for profile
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
  console.log('[[AuthContext_V6]] AuthProvider component rendering...');
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const router = useRouter();
  // We get pathname inside useEffect to ensure it's the latest
  // const pathname = usePathname(); // Removed from here

  const fetchBusinessProfileCallback = useCallback(async (currentUserId?: string) => {
    if (!currentUserId) {
      console.log('[[AuthContext_V6_fetchBusinessProfile]] No currentUserId, clearing profile.');
      setBusinessProfile(null);
      return;
    }
    console.log(`[[AuthContext_V6_fetchBusinessProfile]] Attempting to fetch profile for UID: ${currentUserId}`);
    try {
      const profile = await getBusinessProfileAction(currentUserId);
      console.log('[[AuthContext_V6_fetchBusinessProfile]] Profile fetched:', profile ? `Exists (Name: ${profile?.name})` : 'Null');
      setBusinessProfile(profile);
    } catch (error) {
      console.error('[[AuthContext_V6_fetchBusinessProfile]] Error fetching profile:', error);
      setBusinessProfile(null);
    }
  }, []);

  const setBusinessProfileState = useCallback((profile: BusinessProfile | null) => {
    console.log('[[AuthContext_V6_setBusinessProfileState]] Setting profile to:', profile ? 'Exists' : 'Null');
    setBusinessProfile(profile);
  }, []);

  useEffect(() => {
    console.log('[[AuthContext_V6_Effect]] Subscribing to onAuthStateChanged.');
    if (!auth) {
      console.error('[[AuthContext_V6_Effect]] CRITICAL: Firebase auth object is NOT available.');
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      // Get the current pathname *inside* the callback to ensure it's fresh
      const currentPathname = window.location.pathname; 
      console.log(`[[AuthContext_V6_onAuthStateChanged]] TRIGGERED. User from Firebase: ${firebaseUser ? firebaseUser.uid : 'null'}. Current Path: ${currentPathname}`);
      setUser(firebaseUser);

      if (firebaseUser) {
        console.log('[[AuthContext_V6_onAuthStateChanged]] User detected, fetching profile...');
        await fetchBusinessProfileCallback(firebaseUser.uid);
        if (currentPathname === '/login' || currentPathname === '/register') {
          console.log(`[[AuthContext_V6_onAuthStateChanged]] User logged in and on login/register page. REDIRECTING to /dashboard.`);
          router.push('/dashboard');
          console.log(`[[AuthContext_V6_onAuthStateChanged]] router.push('/dashboard') CALLED.`);
        }
      } else {
        console.log('[[AuthContext_V6_onAuthStateChanged]] No user, clearing business profile.');
        setBusinessProfile(null);
        const unprotectedRoutes = ['/', '/login', '/register'];
        if (!unprotectedRoutes.includes(currentPathname) && !currentPathname.startsWith('/_next/')) {
            console.log(`[[AuthContext_V6_onAuthStateChanged]] User logged out and on protected page ${currentPathname}. REDIRECTING to /login.`);
            router.push('/login');
            console.log(`[[AuthContext_V6_onAuthStateChanged]] router.push('/login') CALLED for logged out user.`);
        }
      }
      setLoading(false);
      console.log(`[[AuthContext_V6_onAuthStateChanged]] State updated. User: ${firebaseUser ? firebaseUser.uid : 'null'}, Loading: false`);
    });

    return () => {
      console.log('[[AuthContext_V6_Effect]] Unsubscribing from onAuthStateChanged.');
      unsubscribe();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router, fetchBusinessProfileCallback]); // pathname is read inside the callback now

  console.log(`[[AuthContext_V6]] AuthProvider returning Provider. Current state: loading=${loading}, user=${user ? user.uid : 'null'}`);
  return (
    <AuthContext.Provider value={{ user, loading, businessProfile, fetchBusinessProfile: fetchBusinessProfileCallback, setBusinessProfileState }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    console.error('[[AuthContext_V6_useAuth]] useAuth must be used within an AuthProvider');
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

