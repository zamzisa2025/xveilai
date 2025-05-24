
"use client";

import type { User as FirebaseUser } from 'firebase/auth';
// Removed: import { onAuthStateChanged } from 'firebase/auth'; // Temporarily remove direct Firebase auth listener
import type { ReactNode } from 'react';
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
// Removed: import { auth } from '@/lib/firebase/firebase'; // Temporarily remove direct auth import
import type { BusinessProfile } from '@/types';
// Removed: import { getBusinessProfile } from '@/actions/profile'; // Temporarily remove profile fetching

interface AuthContextType {
  user: FirebaseUser | null;
  loading: boolean;
  businessProfile: BusinessProfile | null; // Keep for type consistency
  fetchBusinessProfile: (userId?: string) => Promise<void>; // Keep for type consistency
  setBusinessProfileState: (profile: BusinessProfile | null) => void; // Keep for type consistency
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Create a mock user object
const MOCK_USER: FirebaseUser = {
  uid: 'mock-user-uid',
  email: 'mock.user@example.com',
  emailVerified: true,
  displayName: 'Mock User',
  isAnonymous: false,
  photoURL: null,
  providerData: [],
  // Fill in other required FirebaseUser properties with dummy values
  // These are just for the type, they won't be functional
  metadata: {
    creationTime: new Date().toISOString(),
    lastSignInTime: new Date().toISOString(),
  },
  providerId: 'firebase',
  tenantId: null,
  delete: async () => {},
  getIdToken: async () => 'mock-token',
  getIdTokenResult: async () => ({
    token: 'mock-token',
    expirationTime: new Date().toISOString(),
    authTime: new Date().toISOString(),
    issuedAtTime: new Date().toISOString(),
    signInProvider: null,
    signInSecondFactor: null,
    claims: {},
  }),
  reload: async () => {},
  toJSON: () => ({}),
};


export const AuthProvider = ({ children }: { children: ReactNode }) => {
  console.log('[[AuthContext_WORKAROUND]] AuthProvider rendering with MOCK USER.');
  const [user, setUser] = useState<FirebaseUser | null>(MOCK_USER); // Simulate logged-in user
  const [loading, setLoading] = useState(false); // Set loading to false immediately
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  // Effect for redirection based on simulated user state
  useEffect(() => {
    console.log(`[[AuthContext_WORKAROUND_RedirectionCheck]] Path: ${pathname}, User: ${user ? user.uid : 'null'}, Loading: ${loading}`);

    if (loading) {
      console.log('[[AuthContext_WORKAROUND_RedirectionCheck]] Still loading (should not happen with this workaround), no redirection yet.');
      return;
    }

    const unprotectedRoutes = ['/', '/login', '/register'];

    if (user) { // User is "logged in" (mocked)
      console.log(`[[AuthContext_WORKAROUND_RedirectionCheck]] User IS "LOGGED IN": ${user.uid}`);
      if (pathname === '/login' || pathname === '/register') {
        console.log(`[[AuthContext_WORKAROUND_RedirectionCheck]] User on ${pathname}. REDIRECTING to /dashboard.`);
        router.push('/dashboard');
        console.log(`[[AuthContext_WORKAROUND_RedirectionCheck]] router.push('/dashboard') CALLED.`);
      } else {
        console.log(`[[AuthContext_WORKAROUND_RedirectionCheck]] User "logged in" and not on login/register. No redirect from here.`);
      }
    } else { // User is "not logged in" (this case should not be hit with the mock user)
      console.log('[[AuthContext_WORKAROUND_RedirectionCheck]] User IS "LOGGED OUT".');
      if (!unprotectedRoutes.includes(pathname) && !pathname.startsWith('/_next/')) {
        console.log(`[[AuthContext_WORKAROUND_RedirectionCheck]] User on protected page ${pathname}. REDIRECTING to /login.`);
        router.push('/login');
        console.log(`[[AuthContext_WORKAROUND_RedirectionCheck]] router.push('/login') CALLED.`);
      } else {
        console.log(`[[AuthContext_WORKAROUND_RedirectionCheck]] User "logged out" but on unprotected page (${pathname}). No redirect needed.`);
      }
    }
  }, [user, loading, pathname, router]);


  const fetchBusinessProfile = useCallback(async (userId?: string) => {
    console.log('[[AuthContext_WORKAROUND]] fetchBusinessProfile called (dummy for now)');
    // In this workaround, we won't fetch a real profile
    // You could set a mock profile if needed for UI testing
    // For example:
    // setBusinessProfile({
    //   id: 'mock-user-uid',
    //   name: 'Mock Business',
    //   niche: 'Mock Niche',
    //   product: 'Mock Product',
    //   tone: 'Mock Tone',
    // });
  }, []);

  const setBusinessProfileState = useCallback((profile: BusinessProfile | null) => {
     console.log('[[AuthContext_WORKAROUND]] setBusinessProfileState called (dummy for now)');
     setBusinessProfile(profile);
  }, []);

  console.log(`[[AuthContext_WORKAROUND]] AuthProvider returning Provider. Current state: loading=${loading}, user=${user ? user.uid : 'null'}`);
  return (
    <AuthContext.Provider value={{ user, loading, businessProfile, fetchBusinessProfile, setBusinessProfileState }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    console.error('[[AuthContext_WORKAROUND_useAuth]] useAuth must be used within an AuthProvider');
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
