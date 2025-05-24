
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Target, Lightbulb, CheckCircle, BarChart2, Loader2, AlertTriangle, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { BusinessProfile } from '@/types';
import { generateGoalSuggestions, type GenerateGoalSuggestionsInput, type GenerateGoalSuggestionsOutput } from '@/ai/flows/generate-goal-suggestions';

export default function SetYourGoalsPage() {
  const { user, loading: authLoading, businessProfile } = useAuth(); // Using mock user from AuthContext
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [suggestions, setSuggestions] = useState<GenerateGoalSuggestionsOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // If real auth were re-enabled, this would protect the route.
    // With the mock user setup, this primarily handles the initial loading phase.
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const handleGenerateSuggestions = () => {
    if (!businessProfile) {
      toast({
        title: 'Business Profile Needed',
        description: 'Please complete your Business Profile on the dashboard first to get tailored goal suggestions.',
        variant: 'destructive',
      });
      return;
    }

    const input: GenerateGoalSuggestionsInput = {
      businessNiche: businessProfile.niche || '',
      businessProduct: businessProfile.product || '',
      targetAudience: businessProfile.targetAudience,
      audiencePainPoints: businessProfile.audiencePainPoints,
      currentMarketingGoals: businessProfile.marketingGoals,
      uniqueSellingProposition: businessProfile.uniqueSellingProposition,
      brandVoice: businessProfile.brandVoice,
    };

    // Check if essential fields are present to provide meaningful suggestions
    if (!input.businessNiche && !input.businessProduct && !input.targetAudience) {
        toast({
            title: 'More Information Needed',
            description: 'Please provide at least Niche, Product, or Target Audience in your Business Profile for better suggestions.',
            variant: 'destructive'
        });
        return;
    }


    setSuggestions(null); // Clear previous suggestions
    setError(null); // Clear previous errors
    startTransition(async () => {
      try {
        const result = await generateGoalSuggestions(input);
        setSuggestions(result);
        toast({
          title: 'AI Goal Suggestions Generated!',
          description: 'Review the suggestions below.',
        });
      } catch (err) {
        console.error("Error generating goal suggestions:", err);
        const errorMessage = (err instanceof Error) ? err.message : 'Could not generate suggestions at this time.';
        setError(errorMessage);
        toast({
          title: 'Suggestion Generation Failed',
          description: errorMessage,
          variant: 'destructive',
        });
      }
    });
  };

  // This check ensures component doesn't try to render until auth state is determined
  if (authLoading && !user && typeof window !== 'undefined') { // Check typeof window for SSR safety
    return <LoadingSpinner message="Loading Goal Setting..." />;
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
            <Target className="w-8 h-8 text-primary" />
            <CardTitle className="text-2xl font-bold text-primary font-dmSans">Set Your Marketing Goals</CardTitle>
          </div>
          <CardDescription className="text-md text-muted-foreground">
            Define clear objectives for your marketing efforts. Use our AI to get tailored suggestions based on your business profile, or define your own.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Button onClick={handleGenerateSuggestions} disabled={isPending || !businessProfile} className="bg-accent hover:bg-accent/90 text-accent-foreground">
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Generating Suggestions...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-5 w-5" />
                Generate AI Goal Suggestions
              </>
            )}
          </Button>
           {!businessProfile && (
            <p className="text-sm text-amber-700 bg-amber-50 p-3 rounded-md border border-amber-200">
              <AlertTriangle className="inline w-4 h-4 mr-1.5" />
              Please complete your Business Profile on the dashboard to enable AI Goal Suggestions.
            </p>
          )}

          {error && (
            <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-md text-destructive flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2" />
              <p>{error}</p>
            </div>
          )}

          {suggestions && suggestions.suggestedGoals && suggestions.suggestedGoals.length > 0 && (
            <div className="mt-6 space-y-4">
              <h3 className="text-xl font-semibold text-primary flex items-center">
                <Lightbulb className="w-6 h-6 mr-2 text-accent" />
                AI Suggested Goals
              </h3>
              {suggestions.suggestedGoals.map((item, index) => (
                <Card key={index} className="p-4 bg-card shadow-md border">
                  <CardTitle className="text-lg font-semibold text-foreground mb-1">{item.goal}</CardTitle>
                  <CardDescription className="text-sm text-muted-foreground mb-2">{item.reasoning}</CardDescription>
                  {item.exampleKPIs && item.exampleKPIs.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase mb-1">Example KPIs:</h4>
                      <ul className="list-disc list-inside pl-1 space-y-0.5">
                        {item.exampleKPIs.map((kpi, kpiIndex) => (
                          <li key={kpiIndex} className="text-xs text-muted-foreground flex items-center">
                            <BarChart2 className="w-3 h-3 mr-1.5 text-primary/70 shrink-0" /> {kpi}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {/* Placeholder for future "Refine to SMART Goal" button */}
                  {/* <Button variant="outline" size="sm" className="mt-3">Refine to SMART Goal</Button> */}
                </Card>
              ))}
            </div>
          )}
          
          {/* "Next Steps" section */}
          <div className="p-6 bg-secondary/30 rounded-lg mt-8">
            <div className="flex items-center mb-3">
                <CheckCircle className="w-6 h-6 mr-3 text-primary" />
                <p className="text-lg font-semibold text-primary">Next Steps (Coming Soon!)</p>
            </div>
            <p className="text-muted-foreground mb-2">
              Once you have your initial goal ideas (either from AI or your own brainstorming):
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-1 text-sm">
                <li>Select a suggested goal or define your own primary objectives.</li>
                <li>Refine each selected goal into a SMART objective (Specific, Measurable, Achievable, Relevant, Time-bound).</li>
                <li>Identify Key Performance Indicators (KPIs) to track progress for each SMART goal.</li>
                <li>Set ambitious yet realistic 30, 60, and 90-day success metrics or targets for your KPIs.</li>
                <li>Prioritize your goals based on their potential impact and feasibility with your current resources.</li>
                <li>Document these finalized goals, KPIs, and metrics – they will form the foundation of your Marketing Roadmap.</li>
            </ul>
            <p className="text-muted-foreground mt-3 text-sm">
              The outcome of this goal-setting process will be a clear set of objectives that directly guide the strategies and tactics outlined in your Marketing Roadmap.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

    
