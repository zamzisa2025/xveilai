
"use client";

import type { User as FirebaseUser } from 'firebase/auth';
import type { ReactNode } from 'react';
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, type Auth } from 'firebase/auth';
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
  refreshToken: 'mock-refresh-token',
  tenantId: null,
  phoneNumber: null,
  // Required stubs for FirebaseUser type
  delete: async () => {},
  getIdToken: async () => 'mock-token',
  getIdTokenResult: async () => ({ token: 'mock-token', expirationTime: '', authTime: '', issuedAtTime: '', signInProvider: null, signInSecondFactor: null, claims: {} }),
  reload: async () => {},
  toJSON: () => ({}),
};
// Set to 'true' to use the real Firebase auth, 'false' to use the mock user.
export const USE_REAL_AUTH = true; 
// --- END MOCK USER ---


interface AuthContextType {
  user: FirebaseUser | null;
  loading: boolean;
  businessProfile: BusinessProfile | null | undefined; // Allow undefined for initial state
  fetchBusinessProfile: (userId?: string) => Promise<void>;
  setBusinessProfileState: (profile: BusinessProfile | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null | undefined>(undefined);
  const { toast } = useToast(); // Get the toast function
  const router = useRouter();
  const pathname = usePathname();

  const fetchBusinessProfileCallback = useCallback(async (userIdToFetch?: string) => {
    const effectiveId = USE_REAL_AUTH ? userIdToFetch : MOCK_USER_ID_FOR_APP_ACCESS;
    if (!effectiveId) {
      console.warn('[[AuthContext_fetchProfile]] No effective userId, cannot fetch profile.');
      setBusinessProfile(null);
      return;
    }
    try {
      const profile = await getBusinessProfile(effectiveId);
      setBusinessProfile(profile);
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
            const currentToken = await getToken(messaging, { vapidKey: firebaseConfig.vapidKey });
            if (currentToken) {
              await saveFcmToken(currentToken, currentUserId);
            }
          }
        } catch (err) {
          console.error('[[AuthContext_FCM_Setup]] An error occurred during FCM setup:', err);
        }

        onMessage(messaging, (payload) => {
          toast({
            title: payload.notification?.title || 'New Notification',
            description: payload.notification?.body,
          });
        });
      }
  }, [toast]);

  useEffect(() => {
    const initializeAuth = async () => {
      if (USE_REAL_AUTH) {
        if (auth) { // Ensure auth object is defined before using it
          const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
              setUser(firebaseUser);
              if (pathname === '/login' || pathname === '/register') {
                router.push('/dashboard');
              }
              await setupFCM(firebaseUser.uid);
            } else {
              setUser(null);
              setBusinessProfile(null);
            }
            setLoading(false);
          });
          return () => unsubscribe();
        } else {
            console.error("[AuthContext] Firebase auth service is not available. Real auth cannot be initialized.");
            setLoading(false); // Stop loading, as auth cannot proceed
        }
      } else {
        // Use the mock user for development
        setUser(MOCK_USER);
        if (pathname === '/login' || pathname === '/register') {
          router.push('/dashboard');
        }
        await setupFCM(MOCK_USER.uid);
        setLoading(false);
      }
    };
    initializeAuth();
  }, [setupFCM, pathname, router]);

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
