
'use client';

import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import type { ReactNode } from 'react';

const InitialLoading = ({ children }: { children: ReactNode }) => {
  const { loading: authLoading } = useAuth(); // Use the loading state from context

  if (authLoading) {
    return <LoadingSpinner message="Initializing MarketMaestro..." />;
  }

  return <>{children}</>;
};

export default InitialLoading;
