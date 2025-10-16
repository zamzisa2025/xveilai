
'use client';

import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import type { ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

const publicRoutes = ['/login', '/register', '/privacy-policy', '/terms-of-service', '/'];

const InitialLoading = ({ children }: { children: ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // If authentication is still loading, we don't do anything yet.
    if (authLoading) {
      return;
    }

    const isPublic = publicRoutes.some(path => pathname.startsWith(path));

    // If the user is NOT logged in and trying to access a private route, redirect to login.
    if (!user && !isPublic) {
      router.push('/login');
    }

    // If the user IS logged in and trying to access login/register, redirect to dashboard.
    if (user && (pathname === '/login' || pathname === '/register')) {
      router.push('/dashboard');
    }
  }, [user, authLoading, pathname, router]);

  // While auth is loading, always show the spinner.
  if (authLoading) {
    return <LoadingSpinner message="Initializing xveil.ai..." />;
  }

  // If the user is not logged in and on a public page, show the page content.
  if (!user && publicRoutes.some(path => pathname.startsWith(path))) {
    return <>{children}</>;
  }

  // If the user is logged in, show the content (unless the effect above redirects them).
  if (user) {
    return <>{children}</>;
  }

  // Default case: if a non-logged-in user hits a private route, show a spinner while redirecting.
  return <LoadingSpinner message="Redirecting..." />;
};

export default InitialLoading;
