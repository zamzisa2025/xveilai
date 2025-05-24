
"use client";

import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import type { ReactNode } from 'react';
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { auth, db } from '@/lib/firebase/firebase'; // Ensure auth is imported
import type { BusinessProfile } from '@/types'; 
// Temporarily removed: import { getBusinessProfile as getBusinessProfileAction } from '@/actions/profile';

interface AuthContextType {
  user: FirebaseUser | null;
  loading: boolean;
  businessProfile: BusinessProfile | null; // Keep for future, but won't be populated now
  fetchBusinessProfile: (userId?: string) => Promise<void>; // Keep for future
  setBusinessProfileState: (profile: BusinessProfile | null) => void; // Keep for future
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  console.log('[[AuthContext_Simplified_V3]] AuthProvider rendering...');
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null); // Still here, but not actively used in this version
  const router = useRouter();
  const pathname = usePathname();

  // Effect 1: Manages Firebase auth state
  useEffect(() => {
    console.log('[[AuthContext_Simplified_V3_Effect1]] Setting up onAuthStateChanged listener.');
    if (!auth) {
      console.error('[[AuthContext_Simplified_V3_Effect1]] Firebase auth object is NOT available. This is critical.');
      setLoading(false); // Stop loading if auth isn't available
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      console.log(`[[AuthContext_Simplified_V3_onAuthStateChanged]] Event Fired! User from event: ${firebaseUser ? firebaseUser.uid : 'null'}`);
      setUser(firebaseUser);
      setLoading(false);
      console.log(`[[AuthContext_Simplified_V3_onAuthStateChanged]] State updated: user=${firebaseUser ? firebaseUser.uid : 'null'}, loading=false`);
    });

    return () => {
      console.log('[[AuthContext_Simplified_V3_Effect1]] Unsubscribing from onAuthStateChanged.');
      unsubscribe();
    };
  }, []); // Empty dependency array: runs once on mount

  // Effect 2: Handles redirection based on user and loading state
  useEffect(() => {
    console.log(`[[AuthContext_Simplified_V3_Effect2_RedirectionCheck]] Running. Path: ${pathname}, User: ${user ? user.uid : 'null'}, Loading: ${loading}`);

    if (loading) {
      console.log('[[AuthContext_Simplified_V3_Effect2_RedirectionCheck]] Still loading, no redirection yet.');
      return; // Don't do anything if auth state is still loading
    }

    const unprotectedRoutes = ['/', '/login', '/register']; // Add any other public routes

    if (user) { // User is logged in
      console.log(`[[AuthContext_Simplified_V3_Effect2_RedirectionCheck]] User IS LOGGED IN: ${user.uid}`);
      if (pathname === '/login' || pathname === '/register') {
        console.log(`[[AuthContext_Simplified_V3_Effect2_RedirectionCheck]] User on ${pathname}. REDIRECTING to /dashboard.`);
        router.push('/dashboard');
        console.log(`[[AuthContext_Simplified_V3_Effect2_RedirectionCheck]] router.push('/dashboard') CALLED.`);
      } else {
        console.log(`[[AuthContext_Simplified_V3_Effect2_RedirectionCheck]] User logged in and not on login/register. No redirect from here.`);
      }
    } else { // User is not logged in
      console.log('[[AuthContext_Simplified_V3_Effect2_RedirectionCheck]] User IS LOGGED OUT.');
      if (!unprotectedRoutes.includes(pathname) && !pathname.startsWith('/_next/')) {
        console.log(`[[AuthContext_Simplified_V3_Effect2_RedirectionCheck]] User on protected page ${pathname}. REDIRECTING to /login.`);
        router.push('/login');
        console.log(`[[AuthContext_Simplified_V3_Effect2_RedirectionCheck]] router.push('/login') CALLED.`);
      } else {
        console.log(`[[AuthContext_Simplified_V3_Effect2_RedirectionCheck]] User logged out but on unprotected page (${pathname}) or Next.js internal. No redirect to login needed.`);
      }
    }
  }, [user, loading, pathname, router]); // Dependencies for redirection logic

  // Dummy implementations for profile functions to avoid breaking types for now
  const fetchBusinessProfile = useCallback(async (userId?: string) => {
    console.log('[[AuthContext_Simplified_V3]] fetchBusinessProfile called (dummy)');
  }, []);
  const setBusinessProfileState = useCallback((profile: BusinessProfile | null) => {
     console.log('[[AuthContext_Simplified_V3]] setBusinessProfileState called (dummy)');
  }, []);

  console.log(`[[AuthContext_Simplified_V3]] AuthProvider returning Provider. Current state: loading=${loading}, user=${user ? user.uid : 'null'}`);
  return (
    <AuthContext.Provider value={{ user, loading, businessProfile, fetchBusinessProfile, setBusinessProfileState }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    console.error('[[AuthContext_Simplified_V3_useAuth]] useAuth must be used within an AuthProvider');
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
