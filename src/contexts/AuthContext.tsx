
"use client";

import type { User as FirebaseUser } from 'firebase/auth';
import type { ReactNode} from 'react';
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation'; // Keep these for later when real auth is restored
import type { BusinessProfile } from '@/types';
import { getBusinessProfile } from '@/actions/profile'; // We need this to load profile
import { auth } from '@/lib/firebase/firebase'; // Keep for potential future use, though not directly for mock

interface AuthContextType {
  user: FirebaseUser | null;
  loading: boolean;
  businessProfile: BusinessProfile | null;
  fetchBusinessProfile: (userId?: string) => Promise<void>;
  setBusinessProfileState: (profile: BusinessProfile | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// This ID must exactly match MOCK_USER_ID_FOR_PROFILE_ACTIONS in actions/profile.ts
const MOCK_USER_ID = "MOCK_USER_ID_FOR_APP_ACCESS";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  console.log('[[AuthContext_MOCK_WORKAROUND]] AuthProvider component rendering with MOCK USER.');

  const mockUser = { // Simulate a FirebaseUser object
    uid: MOCK_USER_ID,
    email: "mock.user@example.com",
    displayName: "Mock User",
    photoURL: null,
    emailVerified: true,
    isAnonymous: false,
    metadata: {},
    providerData: [],
    getIdToken: async () => "mock-token",
    getIdTokenResult: async () => ({ token: "mock-token", claims: {}, authTime: "", issuedAtTime: "", signInProvider: null, signInSecondFactor: null, expirationTime: "" }),
    reload: async () => {},
    delete: async () => {},
    toJSON: () => ({ uid: MOCK_USER_ID, email: "mock.user@example.com" }),
    providerId: "firebase",
  };

  const [user, setUser] = useState<FirebaseUser | null>(null); // Start as null, then set to mockUser
  const [loading, setLoading] = useState(true); // Start as true
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const router = useRouter(); // Keep for future real auth redirects
  const pathname = usePathname(); // Keep for future real auth redirects

  const fetchBusinessProfileCallback = useCallback(async (userIdToFetch?: string) => {
    const effectiveUserId = userIdToFetch || MOCK_USER_ID; // Use MOCK_USER_ID if no specific ID
    if (!effectiveUserId) {
      console.warn('[[AuthContext_MOCK_fetchProfile]] No effectiveUserId, cannot fetch profile.');
      setBusinessProfile(null);
      return;
    }
    console.log(`[[AuthContext_MOCK_fetchProfile]] Attempting for UID: ${effectiveUserId}`);
    try {
      const profile = await getBusinessProfile(effectiveUserId);
      if (profile) {
        console.log(`[[AuthContext_MOCK_fetchProfile]] Profile found for ${effectiveUserId}:`, profile.name);
        setBusinessProfile(profile);
      } else {
        console.log(`[[AuthContext_MOCK_fetchProfile]] No profile found for ${effectiveUserId}. Setting empty profile.`);
        // Set a default empty profile structure if none found, so form is not completely blank
        // This is important for the form to initialize correctly with defaultValues
        setBusinessProfile({
          id: effectiveUserId,
          name: '',
          niche: '',
          product: '',
          tone: '',
          targetAudience: '',
          marketingGoals: '',
          competitors: '',
          uniqueSellingProposition: '',
        });
      }
    } catch (error) {
      console.error(`[[AuthContext_MOCK_fetchProfile]] Error fetching profile for ${effectiveUserId}:`, error);
      setBusinessProfile(null);
    }
  }, []);

  useEffect(() => {
    console.log('[[AuthContext_MOCK_InitialSetup]] Setting up mock user and fetching profile.');
    setUser(mockUser as FirebaseUser); // Set the mock user
    setLoading(false); // Set loading to false as we are using a mock user
    fetchBusinessProfileCallback(MOCK_USER_ID); // Fetch profile for the mock user

    // Basic redirect logic for mock user, similar to real auth
    // This ensures that if the user lands on login/register, they are moved to dashboard
    if (pathname === '/login' || pathname === '/register') {
        console.log(`[[AuthContext_MOCK_Redirect]] Mock user on ${pathname}. REDIRECTING to /dashboard.`);
        router.push('/dashboard');
    }

  }, [fetchBusinessProfileCallback, pathname, router]); // Add pathname and router to dependencies

  const value = {
    user: user as FirebaseUser, // Cast to FirebaseUser, will be mockUser or null initially
    loading,
    businessProfile,
    fetchBusinessProfile: fetchBusinessProfileCallback,
    setBusinessProfileState: setBusinessProfile, // This function is used by the form to update context
  };

  if (loading && !user) { // Show loading only if truly loading initial state, not after mock user is set
    console.log("[[AuthContext_MOCK_WORKAROUND]] Initial Loading state render. Waiting for mock user setup.");
    return <div>Loading application state...</div>; // Or your loading spinner
  }
  
  console.log(`[[AuthContext_MOCK_WORKAROUND]] AuthProvider returning Provider. State: loading=${loading}, user=${user?.uid || 'null'}`);
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    console.error('[[AuthContext_MOCK_WORKAROUND]] useAuth must be used within an AuthProvider');
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
