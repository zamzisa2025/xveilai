
"use client";

import type { User as FirebaseUser } from 'firebase/auth';
import type { ReactNode } from 'react';
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import type { BusinessProfile } from '@/types';
import { getBusinessProfile, saveBusinessProfile as saveBusinessProfileToServer } from '@/actions/profile';
import { auth, messaging } from '@/lib/firebase/firebase'; // Import messaging
import { firebaseConfig } from '@/lib/firebase/config'; // Import firebaseConfig for VAPID key
import { getToken, onMessage } from 'firebase/messaging'; // FCM functions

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
const MOCK_USER_EMAIL = "mock.user@marketmaestro.app";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  console.log('[[AuthContext_MOCK_WORKAROUND_V2]] AuthProvider component rendering with MOCK USER.');

  // Simulate a FirebaseUser object for the mock user
   const mockUserObject = {
    uid: MOCK_USER_ID,
    email: MOCK_USER_EMAIL,
    displayName: "Mock User",
    emailVerified: true,
    isAnonymous: false,
    metadata: {},
    providerData: [],
    getIdToken: async () => "mock-firebase-token",
    getIdTokenResult: async () => ({ token: "mock-firebase-token", claims: {}, authTime: "", issuedAtTime: "", expirationTime: "", signInProvider: null, signInSecondFactor: null }),
    reload: async () => {},
    delete: async () => {},
    toJSON: () => ({ uid: MOCK_USER_ID, email: MOCK_USER_EMAIL }),
    providerId: "firebase",
  } as unknown as FirebaseUser;


  const [user, setUser] = useState<FirebaseUser | null>(mockUserObject);
  const [loading, setLoading] = useState(false); // Start as false due to mock user
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  const fetchBusinessProfileCallback = useCallback(async (userIdToFetch?: string) => {
    const effectiveUserId = userIdToFetch || MOCK_USER_ID;
    if (!effectiveUserId) {
      console.warn('[[AuthContext_MOCK_fetchProfile_V2]] No effectiveUserId, cannot fetch profile.');
      setBusinessProfile(null);
      return;
    }
    console.log(`[[AuthContext_MOCK_fetchProfile_V2]] Attempting for UID: ${effectiveUserId}`);
    try {
      const profile = await getBusinessProfile(effectiveUserId);
      if (profile) {
        console.log(`[[AuthContext_MOCK_fetchProfile_V2]] Profile found for ${effectiveUserId}:`, profile.name);
        setBusinessProfile(profile);
      } else {
        console.log(`[[AuthContext_MOCK_fetchProfile_V2]] No profile found for ${effectiveUserId}. Setting default empty profile.`);
        const defaultProfile: BusinessProfile = {
          id: effectiveUserId, name: '', niche: '', product: '', tone: '',
          targetAudience: '', audiencePainPoints: '', marketingGoals: '',
          competitors: '', uniqueSellingProposition: '', brandVoice: '',
          brandPillars: '', visualIdentityNotes: '', customPromptsOrNotes: '',
        };
        // Also save this default profile so it exists for the mock user
        await saveBusinessProfileToServer(defaultProfile);
        setBusinessProfile(defaultProfile);
        console.log(`[[AuthContext_MOCK_fetchProfile_V2]] Default profile created and set for ${effectiveUserId}.`);
      }
    } catch (error) {
      console.error(`[[AuthContext_MOCK_fetchProfile_V2]] Error fetching/creating profile for ${effectiveUserId}:`, error);
      setBusinessProfile(null);
    }
  }, []);

  // Effect for initial setup (mock user & profile) and FCM
  useEffect(() => {
    console.log('[[AuthContext_MOCK_InitialSetup_V2]] Setting mock user and fetching profile.');
    setUser(mockUserObject);
    fetchBusinessProfileCallback(MOCK_USER_ID);
    setLoading(false); // Explicitly set loading false after setup

    // FCM Setup
    const setupFCM = async () => {
      if (typeof window !== 'undefined' && messaging && firebaseConfig.vapidKey && firebaseConfig.vapidKey !== "YOUR_VAPID_KEY_HERE") {
        try {
          const permission = await Notification.requestPermission();
          if (permission === 'granted') {
            console.log('[[AuthContext_FCM]] Notification permission granted.');
            const currentToken = await getToken(messaging, { vapidKey: firebaseConfig.vapidKey });
            if (currentToken) {
              console.log('[[AuthContext_FCM]] FCM Token:', currentToken);
              // TODO: Send this token to your server and store it associated with the user
              // For example: await saveFCMTokenToServer(MOCK_USER_ID, currentToken);
            } else {
              console.log('[[AuthContext_FCM]] No registration token available. Request permission to generate one.');
            }
          } else {
            console.log('[[AuthContext_FCM]] Notification permission denied.');
          }
        } catch (err) {
          console.error('[[AuthContext_FCM]] An error occurred while retrieving token or requesting permission. ', err);
        }

        // Handle incoming messages when the app is in the foreground
        onMessage(messaging, (payload) => {
          console.log('[[AuthContext_FCM]] Message received in foreground. ', payload);
          // Customize how you want to handle the foreground message
          // e.g., show a custom in-app notification or update UI
          alert(`Foreground Message: ${payload.notification?.title} - ${payload.notification?.body}`);
        });
      } else {
        if (!messaging) console.log('[[AuthContext_FCM]] Firebase Messaging not initialized.');
        if (!firebaseConfig.vapidKey || firebaseConfig.vapidKey === "YOUR_VAPID_KEY_HERE") {
            console.warn('[[AuthContext_FCM]] VAPID key is not configured. FCM setup skipped. Please set NEXT_PUBLIC_FIREBASE_VAPID_KEY in .env.local');
        }
      }
    };

    setupFCM();

  }, [fetchBusinessProfileCallback]); // Only depends on fetchBusinessProfileCallback

  // Effect for redirection logic (mock user context)
  useEffect(() => {
    console.log(`[[AuthContext_MOCK_RedirectLogic_V2]] Path: ${pathname}, User: ${user?.uid}, Loading: ${loading}`);
    if (!loading && user) { // User is "logged in" (mock user)
      if (pathname === '/login' || pathname === '/register') {
        console.log(`[[AuthContext_MOCK_RedirectLogic_V2]] Mock user on ${pathname}. REDIRECTING to /dashboard.`);
        router.push('/dashboard');
      }
    } else if (!loading && !user) { // Should not happen with current mock setup, but good for real auth
      const unprotectedRoutes = ['/', '/login', '/register']; // Add other public routes here
       // Allow access to Next.js internal paths
      if (!unprotectedRoutes.includes(pathname) && !pathname.startsWith('/_next/')) {
        console.log(`[[AuthContext_MOCK_RedirectLogic_V2]] No user on protected page ${pathname}. REDIRECTING to /login.`);
        router.push('/login');
      }
    }
  }, [user, loading, pathname, router]);


  const value = {
    user,
    loading,
    businessProfile,
    fetchBusinessProfile: fetchBusinessProfileCallback,
    setBusinessProfileState: setBusinessProfile,
  };

  console.log(`[[AuthContext_MOCK_WORKAROUND_V2]] AuthProvider returning Provider. State: loading=${loading}, user=${user?.uid || 'null'}`);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    console.error('[[AuthContext_MOCK_WORKAROUND_V2]] useAuth must be used within an AuthProvider');
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
