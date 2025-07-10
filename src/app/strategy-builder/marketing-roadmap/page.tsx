
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext'; // Using mock user from AuthContext workaround
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Route, Lightbulb, Loader2, Sparkles, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { BusinessProfile } from '@/types';
import { generateMarketingRoadmap, type GenerateMarketingRoadmapInput, type GenerateMarketingRoadmapOutput } from '@/ai/flows/generate-marketing-roadmap';
import ReactMarkdown from 'react-markdown'; // For rendering markdown content
import { cn } from "@/lib/utils";

const COMPLETION_KEY = 'strategyBuilder_roadmapCompleted';

export default function MarketingRoadmapPage() {
  const { user, loading: authLoading, businessProfile } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [roadmapOutput, setRoadmapOutput] = useState<GenerateMarketingRoadmapOutput | null>(null);
  const [error, setError] = useState<string | null>(null);


  // This useEffect handles redirection if the user is not authenticated
  // For now, with the mock user, it mainly ensures the component doesn't try to operate without context
  useEffect(() => {
    if (!authLoading && !user && typeof window !== 'undefined') {
      router.push('/login'); // Or back to strategy builder, or show an error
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

    if (!input.businessNiche && !input.businessProduct && !input.marketingGoals) {
        toast({
            title: 'More Information Needed',
            description: 'Please provide at least Niche, Product, and Marketing Goals in your Business Profile for a better roadmap.',
            variant: 'destructive'
        });
        return;
    }

    setRoadmapOutput(null);
    setError(null);
    startTransition(async () => {
      try {
        const result = await generateMarketingRoadmap(input);
        setRoadmapOutput(result);
        localStorage.setItem(COMPLETION_KEY, 'true'); // Mark as completed
        toast({
          title: 'AI Draft Roadmap Generated!',
          description: 'Review your suggested roadmap below.',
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
            <CardTitle className="text-2xl font-bold text-primary font-dmSans">Marketing Roadmap Generator</CardTitle>
          </div>
          <CardDescription className="text-md text-muted-foreground">
            Leverage AI to draft a strategic marketing roadmap based on your business profile and goals. Click the button below to generate your initial roadmap.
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
                Generate AI Draft Roadmap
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
            <Card className="mt-6 bg-destructive/10 border-destructive/30">
              <CardHeader>
                <CardTitle className="text-destructive flex items-center"><AlertTriangle className="w-5 h-5 mr-2" /> Error Generating Roadmap</CardTitle>
              </Header>
              <CardContent>
                <p>{error}</p>
              </CardContent>
            </Card>
          )}

          {roadmapOutput?.roadmapText && !isPending && (
            <Card className="mt-8 shadow-xl border-accent/30">
              <CardHeader>
                <div className="flex items-center space-x-3">
                    <Lightbulb className="w-8 h-8 text-accent" />
                    <CardTitle className="text-xl font-bold text-accent font-dmSans">AI-Generated Draft Marketing Roadmap</CardTitle>
                </div>
                 <CardDescription className="text-md text-muted-foreground">
                  This is a starting point. Review, refine, and adapt this roadmap to your specific needs.
                </CardDescription>
              </CardHeader>
              <CardContent className={cn(
                "prose prose-sm sm:prose lg:prose-lg xl:prose-xl max-w-none dark:prose-invert text-foreground",
                "prose-headings:text-primary prose-strong:text-foreground prose-a:text-accent hover:prose-a:text-accent/80"
              )}>
                <ReactMarkdown>{roadmapOutput.roadmapText}</ReactMarkdown>
              </CardContent>
            </Card>
          )}
          
          <div className="p-6 bg-secondary/30 rounded-lg mt-8">
            <div className="flex items-center mb-3">
                <Route className="w-6 h-6 mr-3 text-primary" />
                <p className="text-lg font-semibold text-primary">Understanding Your Roadmap</p>
            </div>
            <p className="text-muted-foreground mb-2">
              The generated roadmap provides a strategic outline. Key elements you'll typically find (or should aim to define) include:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-1 text-sm">
                <li><strong>Phased Approach:</strong> Marketing efforts broken down into logical stages (e.g., Foundation, Growth, Optimization).</li>
                <li><strong>Key Objectives per Phase:</strong> What each phase aims to achieve.</li>
                <li><strong>Core Activities & Tactics:</strong> Specific actions to take within each phase (e.g., content creation, SEO, social media campaigns, email marketing).</li>
                <li><strong>Channel Strategy:</strong> Which platforms and channels will be prioritized.</li>
                <li><strong>Key Performance Indicators (KPIs):</strong> How success will be measured for each phase and overall.</li>
                <li><strong>Estimated Timelines:</strong> A general idea of how long each phase might take.</li>
                <li><strong>Resource Considerations:</strong> Notes on budget, team, or tools needed (though the AI might be general here).</li>
            </ul>
            <p className="text-muted-foreground mt-3 text-sm">
              Use this AI-generated draft as a foundation. You'll need to adapt it, set specific timelines, assign responsibilities, and allocate budget to turn it into a fully operational plan.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
