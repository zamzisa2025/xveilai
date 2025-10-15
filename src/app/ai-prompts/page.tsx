'use client'; // Required for hooks

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import PromptGeneratorForm from '@/components/ai/PromptGeneratorForm';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function AIPromptsPage() {
  const { user, loading, businessProfile, fetchBusinessProfile } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user && businessProfile === undefined) { // Check specifically for undefined
      fetchBusinessProfile(user.uid);
    }
  }, [user, loading, router, businessProfile, fetchBusinessProfile]);

  if (loading || !user) {
    return <LoadingSpinner message="Loading AI Prompts..." />;
  }

  // Show loading for profile if user is loaded but profile is still being fetched (is undefined)
  if (businessProfile === undefined) {
    return <LoadingSpinner message="Fetching your profile..." />;
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <PromptGeneratorForm businessProfile={businessProfile} />
    </div>
  );
}
