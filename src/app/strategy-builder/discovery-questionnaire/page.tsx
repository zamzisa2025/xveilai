
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, FileText, AlertTriangle } from 'lucide-react';
import Link from 'next/link';


export default function DiscoveryQuestionnairePage() {
  const { user, loading: authLoading, businessProfile } = useAuth();
  const router = useRouter();


  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);


  if (authLoading || (!user && typeof window !== 'undefined')) {
    return <LoadingSpinner message="Loading Discovery Questionnaire..." />;
  }

  return (
    <div className="container mx-auto py-8 px-4 space-y-8">
      <Button variant="outline" onClick={() => router.push('/strategy-builder')} className="mb-6">
        <ChevronLeft className="w-4 h-4 mr-2" />
        Back to Strategy Builder
      </Button>

      <Card className="shadow-lg border-primary/20">
        <CardHeader>
          <div className="flex items-center space-x-3">
            <FileText className="w-8 h-8 text-primary" />
            <CardTitle className="text-2xl font-bold text-primary font-dmSans">Discovery Questionnaire</CardTitle>
          </div>
          <CardDescription className="text-md text-muted-foreground">
            This module has been integrated into your main **Business Profile** on the dashboard. Filling out your profile provides the AI with the rich details it needs to generate all strategic insights.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 text-center">
            <AlertTriangle className="w-16 h-16 text-amber-500 mx-auto" />
            <p className="text-lg text-foreground mt-4">
                Your central knowledge base for the AI is now your Business Profile.
            </p>
            <p className="text-muted-foreground max-w-2xl mx-auto">
                All the critical questions needed for strategic discovery are now included in the expanded Business Profile form. Please go to your dashboard to fill it out. This ensures all AI features—from roadmap generation to content ideas—pull from one consistent source of truth.
            </p>
            <Button asChild className="bg-accent hover:bg-accent/90 text-accent-foreground text-lg py-3 px-6">
                <Link href="/dashboard">
                    Go to Business Profile
                </Link>
            </Button>
        </CardContent>
      </Card>
    </div>
  );
}
