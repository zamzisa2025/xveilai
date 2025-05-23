
// src/contexts/AuthContext.tsx
"use client";

import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import type { ReactNode } from 'react';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from '@/lib/firebase/firebase'; // db import
import { doc, getDoc } from 'firebase/firestore'; // firestore imports
import type { BusinessProfile } from '@/types';
import { getBusinessProfile as getBusinessProfileAction } from '@/actions/profile';

interface AuthContextType {
  user: FirebaseUser | null;
  loading: boolean;
  businessProfile: BusinessProfile | null;
  fetchBusinessProfile: () => Promise<void>;
  setBusinessProfileState: (profile: BusinessProfile | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  console.log('[AuthContext] AuthProvider rendering...');
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);

  useEffect(() => {
    console.log('[AuthContext] useEffect for onAuthStateChanged running.');
    if (!auth) {
      console.error('[AuthContext] Firebase auth object is not available. Initialization likely failed.');
      setLoading(false); // Prevent infinite loading if auth is missing
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log('[AuthContext] onAuthStateChanged triggered. User:', firebaseUser);
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          console.log('[AuthContext] User found, attempting to fetch business profile for UID:', firebaseUser.uid);
          const profileRef = doc(db, 'businessProfiles', firebaseUser.uid);
          const docSnap = await getDoc(profileRef);
          if (docSnap.exists()) {
            console.log('[AuthContext] Business profile found:', docSnap.data());
            setBusinessProfile({ id: docSnap.id, ...docSnap.data() } as BusinessProfile);
          } else {
            console.log('[AuthContext] No business profile document found for user:', firebaseUser.uid);
            setBusinessProfile(null);
          }
        } catch (error) {
          console.error("[AuthContext] Error fetching business profile in onAuthStateChanged:", error);
          setBusinessProfile(null);
        }
      } else {
        console.log('[AuthContext] No user found by onAuthStateChanged, clearing business profile.');
        setBusinessProfile(null);
      }
      console.log('[AuthContext] Setting loading to false.');
      setLoading(false);
    });

    return () => {
      console.log('[AuthContext] Unsubscribing from onAuthStateChanged.');
      unsubscribe();
    };
  }, []);

  const fetchBusinessProfileManually = async () => {
    console.log('[AuthContext] fetchBusinessProfileManually called.');
    if (user) {
      try {
        const profile = await getBusinessProfileAction();
        if (profile) {
          setBusinessProfile(profile);
        } else {
          setBusinessProfile(null);
        }
      } catch (error) {
        console.error("[AuthContext] Error fetching business profile manually:", error);
        setBusinessProfile(null);
      }
    } else {
      setBusinessProfile(null);
    }
  };
  
  const setBusinessProfileState = (profile: BusinessProfile | null) => {
    console.log('[AuthContext] setBusinessProfileState called with:', profile);
    setBusinessProfile(profile);
  };

  console.log('[AuthContext] AuthProvider value:', { user, loading, businessProfile: 'ommited for brevity' });

  return (
    <AuthContext.Provider value={{ user, loading, businessProfile, fetchBusinessProfile: fetchBusinessProfileManually, setBusinessProfileState }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
