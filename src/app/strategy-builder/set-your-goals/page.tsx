
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ChevronLeft, Target } from 'lucide-react';

export default function SetYourGoalsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || (!user && typeof window !== 'undefined')) {
    return <LoadingSpinner message="Loading Goal Setting..." />;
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
            <Target className="w-8 h-8 text-primary" />
            <CardTitle className="text-2xl font-bold text-primary font-dmSans">Set Your Marketing Goals</CardTitle>
          </div>
          <CardDescription className="text-md text-muted-foreground">
            Define clear, measurable, achievable, relevant, and time-bound (SMART) objectives for your marketing campaigns. This section will help you translate your business aspirations into actionable marketing goals.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-6 bg-secondary/30 rounded-lg">
            <p className="text-lg font-semibold text-primary mb-4">Coming Soon!</p>
            <p className="text-muted-foreground">
              This interactive module will help you:
            </p>
            <ul className="list-disc list-inside mt-4 text-muted-foreground space-y-1">
              <li>Align marketing objectives with overall business goals.</li>
              <li>Brainstorm potential marketing goals based on your discovery input.</li>
              <li>Refine goals into SMART objectives (Specific, Measurable, Achievable, Relevant, Time-bound).</li>
              <li>Identify key performance indicators (KPIs) to track progress for each goal.</li>
              <li>Set 30, 60, and 90-day success metrics.</li>
              <li>Prioritize your goals based on impact and feasibility.</li>
            </ul>
             <p className="text-muted-foreground mt-4">
              The outcome will be a clear set of objectives that will guide your marketing roadmap.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
