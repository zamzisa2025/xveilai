
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ChevronLeft, FileText } from 'lucide-react';

export default function DiscoveryQuestionnairePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || (!user && typeof window !== 'undefined')) {
    return <LoadingSpinner message="Loading Discovery Questionnaire..." />;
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
            <FileText className="w-8 h-8 text-primary" />
            <CardTitle className="text-2xl font-bold text-primary font-dmSans">Discovery Questionnaire</CardTitle>
          </div>
          <CardDescription className="text-md text-muted-foreground">
            This section will feature an interactive questionnaire to help you define your brand, understand your market position, identify key competitors, and reflect on past marketing efforts. The insights gathered here will fuel your strategic planning.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-6 bg-secondary/30 rounded-lg">
            <p className="text-lg font-semibold text-primary mb-4">Coming Soon!</p>
            <p className="text-muted-foreground">
              We're hard at work developing a dynamic and adaptive questionnaire. This tool will guide you through essential questions, mimicking an in-depth agency discovery session.
            </p>
            <ul className="list-disc list-inside mt-4 text-muted-foreground space-y-1">
              <li>Define your brand identity and values.</li>
              <li>Analyze your target audience and their needs.</li>
              <li>Assess your competitive landscape.</li>
              <li>Review past marketing successes and challenges.</li>
              <li>Identify available internal resources and capabilities.</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
