
"use client";

import type { User as FirebaseUser } from 'firebase/auth';
import type { ReactNode } from 'react';
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { useRouter, usePathname } from 'next/navigation';
import type { BusinessProfile } from '@/types';
import { getBusinessProfile } from '@/actions/profile';
import { auth, messaging } from '@/lib/firebase/firebase';
import { firebaseConfig } from '@/lib/firebase/config';
import { getToken, onMessage } from 'firebase/messaging';
import { saveFcmToken } from '@/actions/fcm'; // Import the new action
import { useToast } from '@/hooks/use-toast'; // Import useToast

// --- MOCK USER FOR DEVELOPMENT ---
export const MOCK_USER_ID_FOR_APP_ACCESS = "DEV_USER_001";
const MOCK_USER: FirebaseUser = {
  uid: MOCK_USER_ID_FOR_APP_ACCESS,
  email: 'dev@example.com',
  displayName: 'Dev User',
  photoURL: null,
  emailVerified: true,
  isAnonymous: false,
  metadata: {},
  providerData: [],
  providerId: 'firebase',
  // Required stubs for FirebaseUser type
  delete: async () => {},
  getIdToken: async () => 'mock-token',
  getIdTokenResult: async () => ({ token: 'mock-token', expirationTime: '', authTime: '', issuedAtTime: '', signInProvider: null, signInSecondFactor: null, claims: {} }),
  reload: async () => {},
  toJSON: () => ({}),
};
// Set to 'true' to use the real Firebase auth, 'false' to use the mock user.
export const USE_REAL_AUTH = false; 
// --- END MOCK USER ---


interface AuthContextType {
  user: FirebaseUser | null;
  loading: boolean;
  businessProfile: BusinessProfile | null;
  fetchBusinessProfile: (userId?: string) => Promise<void>;
  setBusinessProfileState: (profile: BusinessProfile | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast(); // Get the toast function

  const fetchBusinessProfileCallback = useCallback(async (userIdToFetch?: string) => {
    const effectiveId = USE_REAL_AUTH ? userIdToFetch : MOCK_USER_ID_FOR_APP_ACCESS;
    if (!effectiveId) {
      console.warn('[[AuthContext_fetchProfile]] No effective userId, cannot fetch profile.');
      setBusinessProfile(null);
      return;
    }
    console.log(`[[AuthContext_fetchProfile]] Attempting for UID: ${effectiveId}`);
    try {
      const profile = await getBusinessProfile(effectiveId);
      if (profile) {
        console.log(`[[AuthContext_fetchProfile]] Profile found for ${effectiveId}:`, profile.name);
        setBusinessProfile(profile);
      } else {
        console.log(`[[AuthContext_fetchProfile]] No profile found for ${effectiveId}.`);
        setBusinessProfile(null);
      }
    } catch (error) {
      console.error(`[[AuthContext_fetchProfile]] Error fetching profile for ${effectiveId}:`, error);
      setBusinessProfile(null);
    }
  }, []);

  const setupFCM = useCallback(async (currentUserId: string) => {
      if (typeof window !== 'undefined' && messaging && firebaseConfig.vapidKey && firebaseConfig.vapidKey !== "YOUR_VAPID_KEY_HERE" && 'Notification' in window) {
        try {
          const permission = await Notification.requestPermission();
          if (permission === 'granted') {
            console.log('[[AuthContext_FCM_Setup]] Notification permission granted.');
            const currentToken = await getToken(messaging, { vapidKey: firebaseConfig.vapidKey });
            if (currentToken) {
              console.log('[[AuthContext_FCM_Setup]] FCM Token obtained:', currentToken);
              // Save the token to Firestore
              await saveFcmToken(currentToken, currentUserId);
            } else {
              console.warn('[[AuthContext_FCM_Setup]] No FCM registration token available. Request a new one.');
            }
          } else {
            console.log('[[AuthContext_FCM_Setup]] Notification permission denied.');
          }
        } catch (err) {
          console.error('[[AuthContext_FCM_Setup]] An error occurred during FCM setup:', err);
        }

        onMessage(messaging, (payload) => {
          console.log('[[AuthContext_FCM_onMessage]] Foreground message received: ', payload);
          // Use our toast component for a nicer notification
          toast({
            title: payload.notification?.title || 'New Notification',
            description: payload.notification?.body,
          });
        });
      } else {
          console.log('[[AuthContext_FCM_Setup]] FCM setup skipped. Conditions not met (missing messaging, vapidKey, or Notification API).');
      }
  }, [toast]); // Added toast to dependency array

  useEffect(() => {
    if (USE_REAL_AUTH) {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          console.log(`[AuthContext] onAuthStateChanged: User is signed in. UID: ${firebaseUser.uid}`);
          setUser(firebaseUser);
          await fetchBusinessProfileCallback(firebaseUser.uid);
          await setupFCM(firebaseUser.uid); // Pass user ID to FCM setup
        } else {
          console.log('[AuthContext] onAuthStateChanged: User is signed out.');
          setUser(null);
          setBusinessProfile(null);
        }
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      // Use the mock user for development
      console.log(`[AuthContext] Using MOCK_USER with UID: ${MOCK_USER.uid}`);
      setUser(MOCK_USER);
      fetchBusinessProfileCallback(MOCK_USER.uid).then(() => {
        setupFCM(MOCK_USER.uid); // Pass mock user ID to FCM setup
      }).finally(() => {
        setLoading(false);
      });
    }
  }, [fetchBusinessProfileCallback, setupFCM]);

  useEffect(() => {
    // This effect handles redirection logic based on the auth state
    if (!loading) { 
      const isAuthPage = pathname === '/login' || pathname === '/register';
      const isHomePage = pathname === '/';
      
      if (user) {
        if (isAuthPage) {
          router.push('/dashboard');
        }
      } else {
        // Only redirect non-authed users if real auth is enabled
        if (USE_REAL_AUTH && !isAuthPage && !isHomePage) {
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

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
