
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ChevronLeft, Route } from 'lucide-react';

export default function MarketingRoadmapPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || (!user && typeof window !== 'undefined')) {
    return <LoadingSpinner message="Loading Marketing Roadmap..." />;
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <Button variant="outline" onClick={() => router.push('/strategy-builder')} className="mb-6">
        <ChevronLeft className="w-4 h-4 mr-2" />
        Back to Strategy Builder
      </Button>
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex items-center space-x-3">
            <Route className="w-8 h-8 text-primary" />
            <CardTitle className="text-2xl font-bold text-primary font-dmSans">Marketing Roadmap</CardTitle>
          </div>
          <CardDescription className="text-md text-muted-foreground">
            Develop a strategic marketing plan with clear deliverables, timelines, and milestones. This section will help you visualize your path to achieving your marketing goals.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-6 bg-secondary/30 rounded-lg">
            <p className="text-lg font-semibold text-primary mb-4">Coming Soon!</p>
            <p className="text-muted-foreground">
              Based on your defined goals and discovery insights, this module will help you:
            </p>
            <ul className="list-disc list-inside mt-4 text-muted-foreground space-y-1">
              <li>Generate a proposed marketing roadmap.</li>
              <li>Outline recommended campaigns and activities.</li>
              <li>Detail key deliverables for each stage.</li>
              <li>Set realistic timelines and milestones.</li>
              <li>Allocate resources and budget (future feature).</li>
              <li>Review, adjust, and approve your action plan.</li>
            </ul>
            <p className="text-muted-foreground mt-4">
              Your personalized roadmap will provide a clear path forward for your marketing initiatives.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
