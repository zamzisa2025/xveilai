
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
import { saveFcmToken } from '@/actions/fcm';
import { useToast } from '@/hooks/use-toast';

interface AuthContextType {
  user: FirebaseUser | null;
  loading: boolean;
  businessProfile: BusinessProfile | null | undefined;
  fetchBusinessProfile: (userId?: string) => Promise<void>;
  setBusinessProfileState: (profile: BusinessProfile | null) => void;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null | undefined>(undefined);
  const [isAdmin, setIsAdmin] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const pathname = usePathname();

  const fetchBusinessProfileCallback = useCallback(async (userIdToFetch?: string) => {
    if (!userIdToFetch) {
      console.warn('[[AuthContext_fetchProfile]] No userId, cannot fetch profile.');
      setBusinessProfile(null);
      setIsAdmin(false);
      return;
    }
    try {
      const profile = await getBusinessProfile(userIdToFetch);
      setBusinessProfile(profile);
      if (profile?.isAdmin) {
          setIsAdmin(true);
      } else {
          setIsAdmin(false);
      }
    } catch (error) {
      console.error(`[[AuthContext_fetchProfile]] Error fetching profile for ${userIdToFetch}:`, error);
      setBusinessProfile(null);
      setIsAdmin(false);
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
    if (!auth) {
      console.error("[AuthContext] Firebase auth service is not available. Real auth cannot be initialized.");
      setLoading(false);
      return;
    }
    
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        // This was the issue. It was redirecting even when the user was trying to log in.
        // Now it will only redirect if the user is already logged in and lands on an auth page.
        // The AuthForm itself handles the redirect *after* a successful login action.
        if (pathname === '/login' || pathname === '/register') {
           // Let the AuthForm handle the redirect on successful action
        }
        await fetchBusinessProfileCallback(firebaseUser.uid);
        await setupFCM(firebaseUser.uid);
      } else {
        setUser(null);
        setBusinessProfile(null);
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [setupFCM, pathname, router, fetchBusinessProfileCallback]);

  const value = {
    user,
    loading,
    businessProfile,
    fetchBusinessProfile: fetchBusinessProfileCallback,
    setBusinessProfileState: setBusinessProfile,
    isAdmin,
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
