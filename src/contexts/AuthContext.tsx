
"use client";

import type { User as FirebaseUser } from 'firebase/auth';
// import { onAuthStateChanged } from 'firebase/auth'; // Real auth disabled for now
import type { ReactNode} from 'react';
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
// import { auth, db } from '@/lib/firebase/firebase'; // Real auth disabled
import type { BusinessProfile } from '@/types';
import { getBusinessProfile } from '@/actions/profile';

interface AuthContextType {
  user: FirebaseUser | null;
  loading: boolean;
  businessProfile: BusinessProfile | null;
  fetchBusinessProfile: (userId?: string) => Promise<void>;
  setBusinessProfileState: (profile: BusinessProfile | null) => void; // Keep this for form updates
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const MOCK_USER_ID = "MOCK_USER_ID_FOR_APP_ACCESS";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  console.log('[[AuthContext_WORKAROUND]] AuthProvider component rendering with MOCK USER.');

  // Simulate a logged-in user
  const mockUser: FirebaseUser = {
    uid: MOCK_USER_ID,
    email: "mock.user@example.com",
    displayName: "Mock User",
    photoURL: null,
    emailVerified: true,
    isAnonymous: false,
    metadata: {},
    providerData: [],
    // Add any other required FirebaseUser properties with mock values
    getIdToken: async () => "mock-token",
    getIdTokenResult: async () => ({ token: "mock-token", claims: {}, authTime: "", issuedAtTime: "", signInProvider: null, signInSecondFactor: null, expirationTime: "" }),
    reload: async () => {},
    delete: async () => {},
    toJSON: () => ({ uid: MOCK_USER_ID, email: "mock.user@example.com" }), // Ensure toJSON is present
    providerId: "firebase", // Add providerId
  } as FirebaseUser;


  const [user, setUser] = useState<FirebaseUser | null>(mockUser);
  const [loading, setLoading] = useState(false); // Start as not loading
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  const fetchBusinessProfileCallback = useCallback(async (userIdToFetch?: string) => {
    const effectiveUserId = userIdToFetch || (user?.uid); // Use current mock user's ID if none provided
    if (!effectiveUserId) {
      console.log('[[AuthContext_WORKAROUND_fetchProfile]] No userId (should use mock), cannot fetch profile.');
      setBusinessProfile(null);
      return;
    }
    console.log(`[[AuthContext_WORKAROUND_fetchProfile]] Attempting for UID: ${effectiveUserId}`);
    try {
      const profile = await getBusinessProfile(effectiveUserId);
      if (profile) {
        console.log(`[[AuthContext_WORKAROUND_fetchProfile]] Profile found for ${effectiveUserId}:`, profile.name);
        setBusinessProfile(profile);
      } else {
        console.log(`[[AuthContext_WORKAROUND_fetchProfile]] No profile for ${effectiveUserId}.`);
        setBusinessProfile(null);
      }
    } catch (error) {
      console.error(`[[AuthContext_WORKAROUND_fetchProfile]] Error for ${effectiveUserId}:`, error);
      setBusinessProfile(null);
    }
  }, [user?.uid]); // Depend on user.uid so it refetches if mock user changes (though it won't here)

  // Effect to fetch profile when mock user is set (on initial load)
  useEffect(() => {
    if (user?.uid === MOCK_USER_ID) {
      console.log('[[AuthContext_WORKAROUND_Effect1_ProfileFetch]] Mock user is set, fetching profile.');
      fetchBusinessProfileCallback(MOCK_USER_ID);
    }
  }, [user?.uid, fetchBusinessProfileCallback]); // Run when user.uid changes (i.e., on mount with mockUser)

  // Effect for redirection
  useEffect(() => {
    console.log(`[[AuthContext_WORKAROUND_Effect2_Redirect]] Path: ${pathname}, User: ${user?.uid || 'null'}, Loading: ${loading}`);

    if (loading) {
      console.log('[[AuthContext_WORKAROUND_Effect2_Redirect]] Still loading, no redirection. (Should not happen with mock setup)');
      return;
    }

    const unprotectedRoutes = ['/', '/login', '/register']; // Adjust as needed

    if (user && user.uid === MOCK_USER_ID) { // Check for our specific mock user
      console.log(`[[AuthContext_WORKAROUND_Effect2_Redirect]] MOCK USER IS ACTIVE (UID: ${user.uid}).`);
      if (pathname === '/login' || pathname === '/register') {
        console.log(`[[AuthContext_WORKAROUND_Effect2_Redirect]] Mock user on ${pathname}. REDIRECTING to /dashboard.`);
        router.push('/dashboard');
      }
    } else {
      // This block should ideally not be hit if mockUser is always set
      console.log('[[AuthContext_WORKAROUND_Effect2_Redirect]] No user (or not mock user). Protecting routes.');
      if (!unprotectedRoutes.includes(pathname) && !pathname.startsWith('/_next/')) {
        console.log(`[[AuthContext_WORKAROUND_Effect2_Redirect]] On protected page ${pathname} without mock user. REDIRECTING to /login.`);
        router.push('/login');
      }
    }
  }, [user, loading, pathname, router]);

  console.log(`[[AuthContext_WORKAROUND]] AuthProvider returning Provider. State: loading=${loading}, user=${user?.uid || 'null'}`);
  return (
    <AuthContext.Provider value={{ user, loading, businessProfile, fetchBusinessProfile: fetchBusinessProfileCallback, setBusinessProfileState: setBusinessProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    console.error('[[AuthContext_WORKAROUND]] useAuth must be used within an AuthProvider');
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
