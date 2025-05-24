
"use client";

import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import type { ReactNode } from 'react';
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { auth } from '@/lib/firebase/firebase';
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
  console.log('[[AuthContext_V8]] AuthProvider component rendering...');
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  const fetchBusinessProfileCallback = useCallback(async (currentUserId?: string) => {
    if (!currentUserId) {
      console.log('[[AuthContext_V8_fetchBusinessProfile]] No currentUserId, clearing profile.');
      setBusinessProfile(null);
      return;
    }
    console.log(`[[AuthContext_V8_fetchBusinessProfile]] Attempting to fetch profile for UID: ${currentUserId}`);
    try {
      const profile = await getBusinessProfileAction(currentUserId);
      console.log('[[AuthContext_V8_fetchBusinessProfile]] Profile fetched:', profile ? `Exists (Name: ${profile?.name})` : 'Null');
      setBusinessProfile(profile);
    } catch (error) {
      console.error('[[AuthContext_V8_fetchBusinessProfile]] Error fetching profile:', error);
      setBusinessProfile(null);
    }
  }, []);

  const setBusinessProfileState = useCallback((profile: BusinessProfile | null) => {
    console.log('[[AuthContext_V8_setBusinessProfileState]] Setting profile to:', profile ? 'Exists' : 'Null');
    setBusinessProfile(profile);
  }, []);

  // Effect 1: Handles Firebase auth state changes and profile fetching
  useEffect(() => {
    console.log('[[AuthContext_V8_Effect1]] Subscribing to onAuthStateChanged.');
    if (!auth) {
      console.error('[[AuthContext_V8_Effect1]] CRITICAL: Firebase auth object is NOT available.');
      setLoading(false); // Stop loading if auth isn't even available
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log(`[[AuthContext_V8_onAuthStateChanged]] Firebase user from event: ${firebaseUser ? firebaseUser.uid : 'null'}`);
      setUser(firebaseUser); // Update user state

      if (firebaseUser) {
        console.log('[[AuthContext_V8_onAuthStateChanged]] User detected. Fetching profile.');
        await fetchBusinessProfileCallback(firebaseUser.uid); // Fetch profile
      } else {
        console.log('[[AuthContext_V8_onAuthStateChanged]] No user from event, clearing business profile.');
        setBusinessProfile(null);
      }
      setLoading(false); // Set loading to false after auth state determined and profile (attempted) fetch
      console.log(`[[AuthContext_V8_onAuthStateChanged]] Auth state processed. setLoading(false). Current user state: ${firebaseUser ? firebaseUser.uid : 'null'}`);
    });

    return () => {
      console.log('[[AuthContext_V8_Effect1]] Unsubscribing from onAuthStateChanged.');
      unsubscribe();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchBusinessProfileCallback]); // fetchBusinessProfileCallback is memoized and stable

  // Effect 2: Handles redirection based on user, loading state, and pathname
  useEffect(() => {
    console.log(`[[AuthContext_V8_Effect2_RedirectionCheck]] Path: ${pathname}, User: ${user ? user.uid : 'null'}, Loading: ${loading}`);
    if (loading) {
      console.log('[[AuthContext_V8_Effect2_RedirectionCheck]] Still loading auth state, no redirection decision yet.');
      return; // Don't do anything if auth state is still loading
    }

    const unprotectedRoutes = ['/', '/login', '/register'];

    if (user) { // User is logged in (or just logged in)
      console.log(`[[AuthContext_V8_Effect2_RedirectionCheck]] User IS AUTHENTICATED: ${user.uid}`);
      if (pathname === '/login' || pathname === '/register') {
        console.log(`[[AuthContext_V8_Effect2_RedirectionCheck]] User on /login or /register. REDIRECTING to /dashboard.`);
        router.push('/dashboard');
        console.log(`[[AuthContext_V8_Effect2_RedirectionCheck]] router.push('/dashboard') CALLED for logged-in user.`);
      } else {
        console.log(`[[AuthContext_V8_Effect2_RedirectionCheck]] User logged in and not on login/register. No redirect needed from here.`);
      }
    } else { // User is not logged in
      console.log('[[AuthContext_V8_Effect2_RedirectionCheck]] User IS NOT AUTHENTICATED.');
      if (typeof pathname === 'string' && !unprotectedRoutes.includes(pathname) && !pathname.startsWith('/_next/')) {
        console.log(`[[AuthContext_V8_Effect2_RedirectionCheck]] User on protected page ${pathname}. REDIRECTING to /login.`);
        router.push('/login');
        console.log(`[[AuthContext_V8_Effect2_RedirectionCheck]] router.push('/login') CALLED for logged-out user on protected page.`);
      } else {
        console.log(`[[AuthContext_V8_Effect2_RedirectionCheck]] User IS NOT AUTHENTICATED but on unprotected page (${pathname}) or Next.js internal. No redirect to login needed.`);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, loading, pathname, router]); // Dependencies for redirection logic

  console.log(`[[AuthContext_V8]] AuthProvider returning Provider. Current state: loading=${loading}, user=${user ? user.uid : 'null'}`);
  return (
    <AuthContext.Provider value={{ user, loading, businessProfile, fetchBusinessProfile: fetchBusinessProfileCallback, setBusinessProfileState }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    console.error('[[AuthContext_V8_useAuth]] useAuth must be used within an AuthProvider');
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
