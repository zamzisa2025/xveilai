
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Route, Sparkles, Loader2, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { BusinessProfile } from '@/types';
import { generateMarketingRoadmap, type GenerateMarketingRoadmapInput, type GenerateMarketingRoadmapOutput } from '@/ai/flows/generate-marketing-roadmap';
import ReactMarkdown from 'react-markdown';

const COMPLETION_KEY = 'strategyBuilder_roadmapCompleted';

export default function MarketingRoadmapPage() {
  const { user, loading: authLoading, businessProfile } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [roadmap, setRoadmap] = useState<GenerateMarketingRoadmapOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user && typeof window !== 'undefined') {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const handleGenerateRoadmap = () => {
    if (!businessProfile) {
      toast({
        title: 'Business Profile Needed',
        description: 'Please complete your Business Profile on the dashboard first to get a tailored roadmap.',
        variant: 'destructive',
      });
      return;
    }

    const input: GenerateMarketingRoadmapInput = {
      businessNiche: businessProfile.niche || '',
      businessProduct: businessProfile.product || '',
      marketingGoals: businessProfile.marketingGoals,
      targetAudience: businessProfile.targetAudience,
      brandVoice: businessProfile.brandVoice,
      uniqueSellingProposition: businessProfile.uniqueSellingProposition,
    };

    if (!input.businessNiche || !input.businessProduct || !input.marketingGoals) {
        toast({
            title: 'More Information Needed',
            description: 'Please provide at least Niche, Product, and Marketing Goals in your Business Profile for the best results.',
            variant: 'destructive'
        });
        return;
    }

    setRoadmap(null);
    setError(null);
    startTransition(async () => {
      try {
        const result = await generateMarketingRoadmap(input);
        setRoadmap(result);
        localStorage.setItem(COMPLETION_KEY, 'true');
        toast({
          title: 'AI Marketing Roadmap Generated!',
          description: 'Review your strategic roadmap below.',
        });
      } catch (err) {
        console.error("Error generating marketing roadmap:", err);
        const errorMessage = (err instanceof Error) ? err.message : 'Could not generate roadmap at this time.';
        setError(errorMessage);
        toast({
          title: 'Roadmap Generation Failed',
          description: errorMessage,
          variant: 'destructive',
        });
      }
    });
  };

  if (authLoading || (!user && typeof window !== 'undefined')) {
    return <LoadingSpinner message="Loading Marketing Roadmap..." />;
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
            <Route className="w-8 h-8 text-primary" />
            <CardTitle className="text-2xl font-bold text-primary font-dmSans">AI Marketing Roadmap</CardTitle>
          </div>
          <CardDescription className="text-md text-muted-foreground">
            Generate a phased marketing plan with key activities and strategic recommendations based on your business profile.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Button onClick={handleGenerateRoadmap} disabled={isPending || !businessProfile} className="bg-accent hover:bg-accent/90 text-accent-foreground">
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Generating Roadmap...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-5 w-5" />
                Generate AI Roadmap
              </>
            )}
          </Button>
           {!businessProfile && (
            <p className="text-sm text-amber-700 bg-amber-50 p-3 rounded-md border border-amber-200">
              <AlertTriangle className="inline w-4 h-4 mr-1.5" />
              Please complete your Business Profile on the dashboard to enable AI Roadmap Generation.
            </p>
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
                    AI is Building Your Roadmap...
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

      {roadmap && roadmap.roadmapText && (
        <Card className="shadow-xl border-accent/30 mt-8">
            <CardHeader>
                <div className="flex items-center space-x-3">
                    <Sparkles className="w-8 h-8 text-accent" />
                    <CardTitle className="text-2xl font-bold text-accent font-dmSans">Your Custom Marketing Roadmap</CardTitle>
                </div>
                <CardDescription className="text-md text-muted-foreground">
                    Here is a strategic guide for your marketing activities.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="prose prose-sm md:prose-base max-w-none prose-headings:text-primary prose-strong:text-foreground prose-a:text-accent">
                    <ReactMarkdown>{roadmap.roadmapText}</ReactMarkdown>
                </div>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
