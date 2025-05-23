// src/contexts/AuthContext.tsx
"use client";

import type { User as FirebaseUser } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import type { ReactNode } from 'react';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '@/lib/firebase/firebase';
import type { BusinessProfile } from '@/types';
import { getBusinessProfile } from '@/actions/profile'; // Assuming this action exists

interface AuthContextType {
  user: FirebaseUser | null;
  loading: boolean;
  businessProfile: BusinessProfile | null;
  fetchBusinessProfile: () => Promise<void>;
  setBusinessProfileState: (profile: BusinessProfile | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);

  const fetchBusinessProfile = async () => {
    if (user) {
      try {
        const profile = await getBusinessProfile();
        if (profile) {
          setBusinessProfile(profile);
        } else {
          setBusinessProfile(null);
        }
      } catch (error) {
        console.error("Error fetching business profile in AuthContext:", error);
        setBusinessProfile(null);
      }
    } else {
      setBusinessProfile(null);
    }
  };
  
  const setBusinessProfileState = (profile: BusinessProfile | null) => {
    setBusinessProfile(profile);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await fetchBusinessProfile();
      } else {
        setBusinessProfile(null); // Clear profile on logout
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []); // Removed user from dependencies to avoid re-fetch loop, rely on onAuthStateChanged

  return (
    <AuthContext.Provider value={{ user, loading, businessProfile, fetchBusinessProfile, setBusinessProfileState }}>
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
