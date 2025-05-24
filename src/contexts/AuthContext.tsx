
"use client";

import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import type { ReactNode} from 'react';
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { auth, db } from '@/lib/firebase/firebase';
import type { BusinessProfile } from '@/types';
import { getBusinessProfile } from '@/actions/profile';

interface AuthContextType {
  user: FirebaseUser | null;
  loading: boolean;
  businessProfile: BusinessProfile | null;
  fetchBusinessProfile: (userId?: string) => Promise<void>;
  setBusinessProfileState: (profile: BusinessProfile | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  console.log('[[AuthContext_Restored]] AuthProvider component rendering...');
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  const fetchBusinessProfileCallback = useCallback(async (userIdToFetch?: string) => {
    if (!userIdToFetch) {
      console.log('[[AuthContext_Restored_fetchProfile]] No userId, cannot fetch profile.');
      setBusinessProfile(null);
      return;
    }
    console.log(`[[AuthContext_Restored_fetchProfile]] Attempting for UID: ${userIdToFetch}`);
    try {
      const profile = await getBusinessProfile(userIdToFetch);
      if (profile) {
        console.log(`[[AuthContext_Restored_fetchProfile]] Profile found for ${userIdToFetch}:`, profile.name);
        setBusinessProfile(profile);
      } else {
        console.log(`[[AuthContext_Restored_fetchProfile]] No profile for ${userIdToFetch}.`);
        setBusinessProfile(null);
      }
    } catch (error) {
      console.error(`[[AuthContext_Restored_fetchProfile]] Error for ${userIdToFetch}:`, error);
      setBusinessProfile(null);
    }
  }, []);

  useEffect(() => {
    console.log('[[AuthContext_Restored_Effect1_AuthState]] Subscribing to onAuthStateChanged.');
    if (!auth) {
      console.error('[[AuthContext_Restored_Effect1_AuthState]] Firebase auth object NOT available. Auth will fail.');
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log(`[[AuthContext_Restored_Effect1_AuthState]] onAuthStateChanged TRIGGERED. User from event: ${firebaseUser?.uid || 'null'}`);
      setUser(firebaseUser);
      if (firebaseUser) {
        await fetchBusinessProfileCallback(firebaseUser.uid);
      } else {
        setBusinessProfile(null);
      }
      setLoading(false);
      console.log(`[[AuthContext_Restored_Effect1_AuthState]] State updated: user=${firebaseUser?.uid || 'null'}, loading=false.`);
    });

    return () => {
      console.log('[[AuthContext_Restored_Effect1_AuthState]] Unsubscribing from onAuthStateChanged.');
      unsubscribe();
    };
  }, [fetchBusinessProfileCallback]);

  useEffect(() => {
    console.log(`[[AuthContext_Restored_Effect2_Redirect]] Path: ${pathname}, User: ${user?.uid || 'null'}, Loading: ${loading}`);

    if (loading) {
      console.log('[[AuthContext_Restored_Effect2_Redirect]] Still loading auth state, no redirection.');
      return;
    }

    const unprotectedRoutes = ['/', '/login', '/register'];

    if (user) {
      console.log(`[[AuthContext_Restored_Effect2_Redirect]] User IS AUTHENTICATED (UID: ${user.uid}).`);
      if (pathname === '/login' || pathname === '/register') {
        console.log(`[[AuthContext_Restored_Effect2_Redirect]] User on ${pathname}. REDIRECTING to /dashboard.`);
        router.push('/dashboard');
        console.log(`[[AuthContext_Restored_Effect2_Redirect]] router.push('/dashboard') CALLED.`);
      }
    } else {
      console.log('[[AuthContext_Restored_Effect2_Redirect]] User IS NOT AUTHENTICATED.');
      if (!unprotectedRoutes.includes(pathname) && !pathname.startsWith('/_next/')) {
        console.log(`[[AuthContext_Restored_Effect2_Redirect]] User on protected page ${pathname}. REDIRECTING to /login.`);
        router.push('/login');
        console.log(`[[AuthContext_Restored_Effect2_Redirect]] router.push('/login') CALLED.`);
      }
    }
  }, [user, loading, pathname, router]);

  console.log(`[[AuthContext_Restored]] AuthProvider returning. State: loading=${loading}, user=${user?.uid || 'null'}`);
  return (
    <AuthContext.Provider value={{ user, loading, businessProfile, fetchBusinessProfile: fetchBusinessProfileCallback, setBusinessProfileState: setBusinessProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    console.error('[[AuthContext_Restored]] useAuth must be used within an AuthProvider');
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
