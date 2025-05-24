
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ChevronLeft, Route, Lightbulb } from 'lucide-react';

export default function MarketingRoadmapPage() {
  const { user, loading } = useAuth(); // Using mock user from AuthContext workaround
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user && typeof window !== 'undefined') {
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
      <Card className="shadow-lg border-primary/20">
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
          <div className="p-6 bg-secondary/30 rounded-lg space-y-4">
            <div className="flex items-start">
              <Lightbulb className="w-6 h-6 mr-3 text-accent shrink-0 mt-1" />
              <div>
                <p className="text-lg font-semibold text-primary mb-2">Your Strategic Action Plan</p>
                <p className="text-muted-foreground">
                  This module is designed to transform your defined goals and discovery insights into an actionable marketing roadmap.
                </p>
              </div>
            </div>
            
            <p className="text-muted-foreground font-medium">Future capabilities will include:</p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2 pl-4">
              <li>
                <strong>AI-Generated Draft Roadmap:</strong> Based on your goals and profile, the system will propose a comprehensive marketing roadmap.
              </li>
              <li>
                <strong>Campaign & Activity Outlines:</strong> Detailed recommendations for specific campaigns and marketing activities tailored to your objectives.
              </li>
              <li>
                <strong>Key Deliverables:</strong> Clearly defined outputs and results for each stage of your plan.
              </li>
              <li>
                <strong>Timelines & Milestones:</strong> A structured schedule with key milestones to track your progress effectively.
              </li>
              <li>
                <strong>Resource Allocation (Future Enhancement):</strong> Tools to help plan budget and resource distribution across activities.
              </li>
              <li>
                <strong>Interactive Review & Adjustment:</strong> You'll be able to review the proposed roadmap, make adjustments, and approve your strategic action plan.
              </li>
            </ul>
            <p className="text-muted-foreground mt-4">
              The aim is to provide a clear, strategic path forward, translating your vision into concrete marketing initiatives and ensuring you stay on track to achieve your business objectives.
            </p>
            <p className="text-sm text-accent/80 font-semibold mt-6">
              (This section is currently under development. The full AI-powered roadmap generation and interactive planning features will be implemented in a future update.)
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
