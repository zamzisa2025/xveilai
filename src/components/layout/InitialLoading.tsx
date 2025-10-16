
'use client';

import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import type { ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

const publicRoutes = ['/', '/login', '/register', '/privacy-policy', '/terms-of-service'];

const InitialLoading = ({ children }: { children: ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const isPublicRoute = publicRoutes.some(path => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path);
  });
  
  useEffect(() => {
    if (authLoading) return; // Wait until authentication check is complete

    // If user is not logged in and is on a private route, redirect to login.
    if (!user && !isPublicRoute) {
      router.push('/login');
    }

    // If user IS logged in and trying to access login/register, redirect to dashboard.
    if (user && (pathname === '/login' || pathname === '/register')) {
      router.push('/dashboard');
    }
  }, [user, authLoading, pathname, router, isPublicRoute]);

  // Always show spinner while auth is in progress
  if (authLoading) {
    return <LoadingSpinner message="Initializing xveil.ai..." />;
  }

  // If we are on a private route and there's no user yet (during the redirect),
  // show the spinner to prevent a flash of the login page.
  if (!isPublicRoute && !user) {
    return <LoadingSpinner message="Redirecting..." />;
  }

  // Otherwise, show the content.
  return <>{children}</>;
};

export default InitialLoading;
