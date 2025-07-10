
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, FileText, AlertTriangle, Sparkles, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { generateDiscoverySummary, type GenerateDiscoverySummaryInput, type GenerateDiscoverySummaryOutput } from '@/ai/flows/generate-discovery-summary';
import DiscoverySummaryDisplay from '@/components/strategy-builder/DiscoverySummaryDisplay';

const COMPLETION_KEY = 'strategyBuilder_discoveryCompleted';

export default function DiscoveryQuestionnairePage() {
  const { user, loading: authLoading, businessProfile } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [summary, setSummary] = useState<GenerateDiscoverySummaryOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const handleGenerateSummary = () => {
    if (!businessProfile) {
      toast({
        title: 'Business Profile Needed',
        description: 'Please complete your Business Profile on the dashboard first to get a summary.',
        variant: 'destructive',
      });
      return;
    }

    const input: GenerateDiscoverySummaryInput = {
      // For this summary, we'll use a subset of the profile.
      // We'll create a narrative from key fields for the AI.
      brandStory: `The brand is named '${businessProfile.name}'. It operates in the '${businessProfile.niche}' niche. The core product is '${businessProfile.product}'. The desired brand voice is '${businessProfile.brandVoice || businessProfile.tone}'.`,
      marketPosition: `The target audience is described as: '${businessProfile.targetAudience}'. Their primary pain points are: '${businessProfile.audiencePainPoints}'. Our Unique Selling Proposition is: '${businessProfile.uniqueSellingProposition}'.`,
      competitors: `Key competitors are identified as: '${businessProfile.competitors}'.`,
      pastMarketing: `The current marketing goals are: '${businessProfile.marketingGoals}'.`,
      resources: `No specific budget information provided, but the focus is on leveraging AI for marketing efforts.`,
    };

    if (!businessProfile.niche || !businessProfile.product) {
        toast({
            title: 'More Information Needed',
            description: 'Please provide at least a Niche and Product in your Business Profile for the best results.',
            variant: 'destructive'
        });
        return;
    }

    setSummary(null);
    setError(null);
    startTransition(async () => {
      try {
        const result = await generateDiscoverySummary(input);
        setSummary(result);
        localStorage.setItem(COMPLETION_KEY, 'true');
        window.dispatchEvent(new Event('storage')); // Trigger progress bar update
        toast({
          title: 'AI Summary Generated!',
          description: 'Review your strategic summary below.',
        });
      } catch (err) {
        console.error("Error generating discovery summary:", err);
        const errorMessage = (err instanceof Error) ? err.message : 'Could not generate summary at this time.';
        setError(errorMessage);
        toast({
          title: 'Summary Generation Failed',
          description: errorMessage,
          variant: 'destructive',
        });
      }
    });
  };

  if (authLoading || (!user && typeof window !== 'undefined')) {
    return <LoadingSpinner message="Loading Discovery Questionnaire..." />;
  }

  const isProfileStarted = businessProfile && businessProfile.name;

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
            <CardTitle className="text-2xl font-bold text-primary font-dmSans">Discovery Summary</CardTitle>
          </div>
          <CardDescription className="text-md text-muted-foreground">
            This module uses the information from your main **Business Profile** to generate an AI-powered strategic summary.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {!isProfileStarted ? (
            <div className="text-center p-6 bg-secondary/30 rounded-lg">
              <AlertTriangle className="w-16 h-16 text-amber-500 mx-auto" />
              <p className="text-lg text-foreground mt-4">
                  Please complete your Business Profile first.
              </p>
              <p className="text-muted-foreground max-w-2xl mx-auto mt-2">
                  Your Business Profile is the central knowledge base for the AI. Once you fill it out on the dashboard, you can come back here to generate a strategic summary.
              </p>
              <Button asChild className="mt-4 bg-accent hover:bg-accent/90 text-accent-foreground text-lg py-3 px-6">
                  <Link href="/dashboard">
                      Go to Business Profile
                  </Link>
              </Button>
            </div>
          ) : (
            <Button onClick={handleGenerateSummary} disabled={isPending} className="bg-accent hover:bg-accent/90 text-accent-foreground">
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Analyzing Your Profile...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-5 w-5" />
                  Generate AI Strategic Summary
                </>
              )}
            </Button>
          )}

           {error && (
            <Card className="p-4 bg-destructive/10 border border-destructive/30 text-destructive flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2" />
              <p>{error}</p>
            </Card>
          )}
        </CardContent>
      </Card>
      
      {isPending && (
         <Card className="shadow-lg border-primary/20 animate-pulse">
            <CardHeader>
                <CardTitle className="text-xl font-bold text-primary flex items-center">
                    <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                    AI is analyzing your profile...
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="h-4 bg-muted rounded w-3/4"></div>
                <div className="h-4 bg-muted rounded w-1/2"></div>
                <div className="h-4 bg-muted rounded w-full"></div>
                <div className="h-4 bg-muted rounded w-2/3"></div>
            </CardContent>
        </Card>
      )}

      {summary && (
        <DiscoverySummaryDisplay summary={summary} />
      )}
    </div>
  );
}
