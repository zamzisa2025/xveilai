'use client';

import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import type { ReactNode } from 'react';

const InitialLoading = ({ children }: { children: ReactNode }) => {
  const { loading: authLoading } = useAuth();

  // This component's only job is to show a loading screen while the
  // AuthProvider is verifying the user's session with Firebase.
  // Route protection is handled by individual pages.
  if (authLoading) {
    return <LoadingSpinner message="Initializing xveil.ai..." />;
  }

  // Once the auth state is confirmed, render the actual application.
  return <>{children}</>;
};

export default InitialLoading;
