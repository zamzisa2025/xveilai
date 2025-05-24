
// src/contexts/AuthContext.tsx
"use client";

import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import type { ReactNode } from 'react';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from '@/lib/firebase/firebase'; // db import
import { doc, getDoc, setDoc } from 'firebase/firestore'; // firestore imports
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
  console.log('[[AuthContext]] AuthProvider component rendering / re-rendering...');
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true); // CORRECT: Initialize loading to true
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);

  useEffect(() => {
    console.log('[[AuthContext]] useEffect for onAuthStateChanged is RUNNING.');
    
    if (!auth) {
      console.error('[[AuthContext]] CRITICAL: Firebase auth object is NOT available in AuthContext. Firebase might not have initialized correctly. App will likely be stuck.');
      setLoading(false); 
      return;
    }
    console.log('[[AuthContext]] Firebase auth object IS available. Subscribing to onAuthStateChanged.');

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log('[[AuthContext]] onAuthStateChanged TRIGGERED. Firebase user:', firebaseUser ? firebaseUser.uid : 'null');
      setUser(firebaseUser);
      if (firebaseUser) {
        console.log('[[AuthContext]] User found by onAuthStateChanged. Attempting to fetch business profile for UID:', firebaseUser.uid);
        try {
          // Try fetching profile using the action first for consistency
          const profile = await getBusinessProfileAction();
          if (profile) {
            console.log('[[AuthContext]] Business profile FOUND via getBusinessProfileAction in onAuthStateChanged:', profile);
            setBusinessProfile(profile);
          } else {
             // Fallback to direct fetch if action returns null (e.g. new user before profile exists)
            const profileRef = doc(db, 'businessProfiles', firebaseUser.uid);
            const docSnap = await getDoc(profileRef);
            if (docSnap.exists()) {
              console.log('[[AuthContext]] Business profile FOUND via direct getDoc in onAuthStateChanged:', docSnap.data());
              setBusinessProfile({ id: docSnap.id, ...docSnap.data() } as BusinessProfile);
            } else {
              console.log('[[AuthContext]] NO business profile document found for user in onAuthStateChanged:', firebaseUser.uid);
              setBusinessProfile(null);
            }
          }
        } catch (error) {
          console.error("[[AuthContext]] Error fetching business profile in onAuthStateChanged:", error);
          setBusinessProfile(null);
        }
      } else {
        console.log('[[AuthContext]] No user (null) from onAuthStateChanged, clearing business profile.');
        setBusinessProfile(null);
      }
      console.log('[[AuthContext]] Setting loading to FALSE after onAuthStateChanged logic.');
      setLoading(false);
    }, (error) => {
      console.error('[[AuthContext]] Error in onAuthStateChanged listener itself:', error);
      setLoading(false); 
    });

    return () => {
      console.log('[[AuthContext]] Unsubscribing from onAuthStateChanged.');
      unsubscribe();
    };
  }, []);

  const fetchBusinessProfileManually = async () => {
    console.log('[[AuthContext]] fetchBusinessProfileManually called.');
    if (user) {
      setLoading(true); 
      console.log('[[AuthContext]] User exists, fetching profile manually for UID:', user.uid);
      try {
        const profile = await getBusinessProfileAction(); 
        if (profile) {
          console.log('[[AuthContext]] Manual profile fetch SUCCESSFUL:', profile);
          setBusinessProfile(profile);
        } else {
          console.log('[[AuthContext]] Manual profile fetch returned NO profile.');
          setBusinessProfile(null);
        }
      } catch (error) {
        console.error("[[AuthContext]] Error fetching business profile manually:", error);
        setBusinessProfile(null);
      } finally {
        setLoading(false);
      }
    } else {
      console.log('[[AuthContext]] No user, cannot fetch profile manually. Clearing business profile.');
      setBusinessProfile(null);
    }
  };
  
  const setBusinessProfileState = (profile: BusinessProfile | null) => {
    console.log('[[AuthContext]] setBusinessProfileState called with:', profile ? 'Profile data' : 'null');
    setBusinessProfile(profile);
  };

  console.log('[[AuthContext]] AuthProvider returning Provider. Current state: loading =', loading, 'user =', user ? user.uid : 'null');

  return (
    <AuthContext.Provider value={{ user, loading, businessProfile, fetchBusinessProfile: fetchBusinessProfileManually, setBusinessProfileState }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    console.error('[[AuthContext]] CRITICAL: useAuth must be used within an AuthProvider. Context is undefined.');
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
