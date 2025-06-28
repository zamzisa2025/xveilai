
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

  const fetchBusinessProfileCallback = useCallback(async (userIdToFetch?: string) => {
    if (!userIdToFetch) {
      console.warn('[[AuthContext_fetchProfile]] No userId provided, cannot fetch profile.');
      setBusinessProfile(null);
      return;
    }
    console.log(`[[AuthContext_fetchProfile]] Attempting for UID: ${userIdToFetch}`);
    try {
      const profile = await getBusinessProfile(userIdToFetch);
      if (profile) {
        console.log(`[[AuthContext_fetchProfile]] Profile found for ${userIdToFetch}:`, profile.name);
        setBusinessProfile(profile);
      } else {
        console.log(`[[AuthContext_fetchProfile]] No profile found for ${userIdToFetch}. A default will be created upon registration.`);
        setBusinessProfile(null); // Explicitly set to null if not found
      }
    } catch (error) {
      console.error(`[[AuthContext_fetchProfile]] Error fetching/creating profile for ${userIdToFetch}:`, error);
      setBusinessProfile(null);
    }
  }, []);

  const setupFCM = useCallback(async () => {
      console.log('[[AuthContext_FCM_Setup]] Attempting to set up FCM.');
      if (typeof window !== 'undefined' && messaging && firebaseConfig.vapidKey && firebaseConfig.vapidKey !== "YOUR_VAPID_KEY_HERE" && Notification) {
        console.log('[[AuthContext_FCM_Setup]] FCM prerequisites met.');
        try {
          const permission = await Notification.requestPermission();
          console.log(`[[AuthContext_FCM_Setup]] Notification permission status: ${permission}`);

          if (permission === 'granted') {
            console.log('[[AuthContext_FCM_Setup]] Notification permission granted. Attempting to get FCM token...');
            const currentToken = await getToken(messaging, { vapidKey: firebaseConfig.vapidKey });
            if (currentToken) {
              console.log('[[AuthContext_FCM_Setup]] FCM Token obtained:', currentToken);
              // TODO: Send this token to your server and store it associated with the user
            } else {
              console.warn('[[AuthContext_FCM_Setup]] No FCM registration token available.');
            }
          }
        } catch (err) {
          console.error('[[AuthContext_FCM_Setup]] An error occurred during FCM setup:', err);
        }

        onMessage(messaging, (payload) => {
          console.log('[[AuthContext_FCM_onMessage]] Foreground message received: ', payload);
          alert(`Foreground Message: ${payload.notification?.title} - ${payload.notification?.body}`);
        });
      } else {
        console.warn('[[AuthContext_FCM_Setup]] FCM prerequisites NOT met.');
      }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        console.log(`[AuthContext] onAuthStateChanged: User is signed in. UID: ${firebaseUser.uid}`);
        setUser(firebaseUser);
        await fetchBusinessProfileCallback(firebaseUser.uid);
        await setupFCM(); // Setup FCM for the logged-in user
      } else {
        console.log('[AuthContext] onAuthStateChanged: User is signed out.');
        setUser(null);
        setBusinessProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [fetchBusinessProfileCallback, setupFCM]);

  useEffect(() => {
    if (!loading) {
      const isAuthPage = pathname === '/login' || pathname === '/register';
      const isHomePage = pathname === '/';
      
      if (user) {
        // If user is logged in and on an auth page, redirect them away.
        if (isAuthPage) {
          console.log(`[AuthContext] User logged in, redirecting from auth page to /dashboard.`);
          router.push('/dashboard');
        }
      } else {
        // If user is not logged in, and not on a public page, redirect to login.
        if (!isAuthPage && !isHomePage) {
          console.log(`[AuthContext] No user, redirecting from protected page ${pathname} to /login.`);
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
