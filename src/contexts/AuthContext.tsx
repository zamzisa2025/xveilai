
"use client";

import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged }  from 'firebase/auth';
import type { ReactNode } from 'react';
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation'; // Use next/navigation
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
  console.log('[[AuthContext]] AuthProvider component rendering / re-rendering...');
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true); // Start as true
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  const fetchBusinessProfileCallback = useCallback(async (currentUserId?: string) => {
    if (!currentUserId) {
      console.log('[[AuthContext_fetchBusinessProfile]] No currentUserId provided, clearing profile.');
      setBusinessProfile(null);
      return;
    }
    console.log(`[[AuthContext_fetchBusinessProfile]] Attempting to fetch profile for UID: ${currentUserId}`);
    try {
      const profile = await getBusinessProfileAction(currentUserId);
      console.log('[[AuthContext_fetchBusinessProfile]] Profile fetched:', profile ? `Exists (Name: ${profile.name})` : 'Null');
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

  // Effect 1: Handle Firebase Auth State Subscription & Profile Fetching
  useEffect(() => {
    console.log('[[AuthContext_Effect1]] Subscribing to onAuthStateChanged.');
    if (!auth) {
      console.error('[[AuthContext_Effect1]] CRITICAL: Firebase auth object is NOT available. Cannot subscribe.');
      setLoading(false); // Stop loading if auth is not available
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log('[[AuthContext_onAuthStateChanged]] TRIGGERED. User from Firebase event:', firebaseUser ? firebaseUser.uid : 'null');
      setUser(firebaseUser); // Update user state

      if (firebaseUser) {
        console.log('[[AuthContext_onAuthStateChanged]] User detected, fetching profile...');
        await fetchBusinessProfileCallback(firebaseUser.uid);
      } else {
        console.log('[[AuthContext_onAuthStateChanged]] No user from event, clearing business profile.');
        setBusinessProfile(null);
      }
      
      setLoading(false); // Crucial: set loading to false after processing auth state and profile
      console.log(`[[AuthContext_onAuthStateChanged]] State updated. User state: ${firebaseUser ? firebaseUser.uid : 'null'}, Loading: false`);
    }, (error) => {
      console.error('[[AuthContext_onAuthStateChanged]] Error in listener:', error);
      setUser(null);
      setBusinessProfile(null);
      setLoading(false);
    });

    return () => {
      console.log('[[AuthContext_Effect1]] Unsubscribing from onAuthStateChanged.');
      unsubscribe();
    };
  }, [fetchBusinessProfileCallback]); // fetchBusinessProfileCallback is memoized

  // Effect 2: Handle Redirection based on auth state, loading state, and pathname
  useEffect(() => {
    console.log(`[[AuthContext_Effect2_RedirectionCheck]] Path: ${pathname}, User: ${user ? user.uid : 'null'}, Loading: ${loading}`);

    if (loading) {
      console.log('[[AuthContext_Effect2_RedirectionCheck]] Still loading auth state, no redirection yet.');
      return; // Don't redirect if we are still loading the auth state
    }

    const unprotectedRoutes = ['/', '/login', '/register']; // Add any other public routes

    if (user) {
      // User IS logged in
      console.log(`[[AuthContext_Effect2_RedirectionCheck]] User ${user.uid} IS LOGGED IN.`);
      if (pathname === '/login' || pathname === '/register') {
        console.log(`[[AuthContext_Effect2_RedirectionCheck]] User IS LOGGED IN and on ${pathname}. REDIRECTING to /dashboard.`);
        router.push('/dashboard');
        console.log(`[[AuthContext_Effect2_RedirectionCheck]] router.push('/dashboard') CALLED.`);
      } else {
        console.log(`[[AuthContext_Effect2_RedirectionCheck]] User IS LOGGED IN and on ${pathname}. No redirect needed.`);
      }
    } else {
      // User IS NOT logged in
      console.log('[[AuthContext_Effect2_RedirectionCheck]] User IS LOGGED OUT.');
      if (!unprotectedRoutes.includes(pathname) && !pathname.startsWith('/_next/')) {
        console.log(`[[AuthContext_Effect2_RedirectionCheck]] User IS LOGGED OUT and on protected page ${pathname}. REDIRECTING to /login.`);
        router.push('/login');
        console.log(`[[AuthContext_Effect2_RedirectionCheck]] router.push('/login') CALLED.`);
      } else {
        console.log(`[[AuthContext_Effect2_RedirectionCheck]] User IS LOGGED OUT and on unprotected page (${pathname}) or Next.js internal path. No redirect to login needed.`);
      }
    }
  }, [user, loading, pathname, router]); // Dependencies for redirection logic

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
