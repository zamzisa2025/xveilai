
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

const MOCK_USER_ID = "MOCK_USER_ID_FOR_APP_ACCESS";
const MOCK_USER_EMAIL = "mock.user@marketmaestro.app";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  console.log('[[AuthContext_MOCK_WORKAROUND_V2]] AuthProvider component rendering with MOCK USER.');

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
  const [loading, setLoading] = useState(true); // Start as true for initial setup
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
        await saveBusinessProfileToServer(defaultProfile);
        setBusinessProfile(defaultProfile);
        console.log(`[[AuthContext_MOCK_fetchProfile_V2]] Default profile created and set for ${effectiveUserId}.`);
      }
    } catch (error) {
      console.error(`[[AuthContext_MOCK_fetchProfile_V2]] Error fetching/creating profile for ${effectiveUserId}:`, error);
      setBusinessProfile(null);
    }
  }, []);

  useEffect(() => {
    console.log('[[AuthContext_MOCK_InitialSetup_V2_useEffect]] Running effect for mock user setup and FCM.');
    setUser(mockUserObject); // Set mock user
    fetchBusinessProfileCallback(MOCK_USER_ID).finally(() => {
      console.log('[[AuthContext_MOCK_InitialSetup_V2_useEffect]] Business profile fetch attempt complete, setting loading to false.');
      setLoading(false); // Set loading to false after profile fetch attempt
    });

    const setupFCM = async () => {
      console.log('[[AuthContext_FCM_Setup]] Attempting to set up FCM.');
      if (typeof window !== 'undefined' && messaging && firebaseConfig.vapidKey && firebaseConfig.vapidKey !== "YOUR_VAPID_KEY_HERE" && Notification) {
        console.log('[[AuthContext_FCM_Setup]] FCM prerequisites met (window, messaging, VAPID key, Notification API).');
        try {
          console.log('[[AuthContext_FCM_Setup]] Requesting notification permission...');
          const permission = await Notification.requestPermission();
          console.log(`[[AuthContext_FCM_Setup]] Notification permission status: ${permission}`);

          if (permission === 'granted') {
            console.log('[[AuthContext_FCM_Setup]] Notification permission granted. Attempting to get FCM token...');
            const currentToken = await getToken(messaging, { vapidKey: firebaseConfig.vapidKey });
            if (currentToken) {
              console.log('[[AuthContext_FCM_Setup]] FCM Token obtained:', currentToken);
              // TODO: Send this token to your server and store it associated with the user
            } else {
              console.warn('[[AuthContext_FCM_Setup]] No FCM registration token available. Request permission to generate one, or check service worker.');
            }
          } else {
            console.warn('[[AuthContext_FCM_Setup]] Notification permission denied by user.');
          }
        } catch (err) {
          console.error('[[AuthContext_FCM_Setup]] An error occurred during FCM setup (permission or token retrieval):', err);
        }

        onMessage(messaging, (payload) => {
          console.log('[[AuthContext_FCM_onMessage]] Foreground message received: ', payload);
          // Customize how you want to handle the foreground message
          alert(`Foreground Message: ${payload.notification?.title} - ${payload.notification?.body}`);
        });
      } else {
        console.warn('[[AuthContext_FCM_Setup]] FCM prerequisites NOT met.');
        if (typeof window === 'undefined') console.warn('[[AuthContext_FCM_Setup]] Reason: Not in browser environment (window is undefined).');
        if (!messaging) console.warn('[[AuthContext_FCM_Setup]] Reason: Firebase Messaging (messaging) object is not available.');
        if (!firebaseConfig.vapidKey || firebaseConfig.vapidKey === "YOUR_VAPID_KEY_HERE") {
            console.warn('[[AuthContext_FCM_Setup]] Reason: VAPID key is not configured.');
        }
        if(!Notification) console.warn('[[AuthContext_FCM_Setup]] Reason: Notification API not available in this browser/context.');
      }
    };

    setupFCM();
  }, [fetchBusinessProfileCallback]); // fetchBusinessProfileCallback is stable

  useEffect(() => {
    console.log(`[[AuthContext_MOCK_RedirectLogic_V2_useEffect]] Path: ${pathname}, User: ${user?.uid}, Loading: ${loading}`);
    if (!loading) {
      if (user) { // User is "logged in" (mock user)
        if (pathname === '/login' || pathname === '/register') {
          console.log(`[[AuthContext_MOCK_RedirectLogic_V2_useEffect]] Mock user on ${pathname}. REDIRECTING to /dashboard.`);
          router.push('/dashboard');
        }
      } else { // No user (should not happen in current mock setup but good for real auth)
        const unprotectedRoutes = ['/', '/login', '/register'];
        if (!unprotectedRoutes.includes(pathname) && !pathname.startsWith('/_next/')) {
          console.log(`[[AuthContext_MOCK_RedirectLogic_V2_useEffect]] No user on protected page ${pathname}. REDIRECTING to /login.`);
          router.push('/login');
        }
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

  console.log(`[[AuthContext_MOCK_WORKAROUND_V2_Render]] AuthProvider returning Provider. State: loading=${loading}, user=${user?.uid || 'null'}`);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    console.error('[[AuthContext_MOCK_WORKAROUND_V2_useAuth]] useAuth must be used within an AuthProvider');
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
