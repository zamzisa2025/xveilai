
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
  fetchBusinessProfile: () => Promise<void>; // Renamed for clarity from fetchBusinessProfileManually
  setBusinessProfileState: (profile: BusinessProfile | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser); // Update context state with the user from Firebase auth
      if (firebaseUser) {
        // Fetch profile using the fresh firebaseUser directly
        try {
          const profileRef = doc(db, 'businessProfiles', firebaseUser.uid);
          const docSnap = await getDoc(profileRef);
          if (docSnap.exists()) {
            setBusinessProfile({ id: docSnap.id, ...docSnap.data() } as BusinessProfile);
          } else {
            console.log('No business profile document found for user:', firebaseUser.uid);
            setBusinessProfile(null);
          }
        } catch (error) {
          console.error("Error fetching business profile directly in AuthContext on auth state change:", error);
          setBusinessProfile(null);
        }
      } else {
        setBusinessProfile(null); // Clear profile on logout or if no user
      }
      setLoading(false); // Crucially, set loading to false after all checks and fetches
    });

    return () => unsubscribe(); // Cleanup subscription on unmount
  }, []); // Empty dependency array ensures this runs once on mount and cleans up properly

  // This function is for manual refetches by components, using the getBusinessProfileAction
  const fetchBusinessProfileManually = async () => {
    if (user) { // 'user' here is the context state, which should be up-to-date
      try {
        const profile = await getBusinessProfileAction(); // Call the server action
        if (profile) {
          setBusinessProfile(profile);
        } else {
          setBusinessProfile(null);
        }
      } catch (error) {
        console.error("Error fetching business profile manually in AuthContext:", error);
        setBusinessProfile(null);
      }
    } else {
      setBusinessProfile(null);
    }
  };
  
  const setBusinessProfileState = (profile: BusinessProfile | null) => {
    setBusinessProfile(profile);
  };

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
