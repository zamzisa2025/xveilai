
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Route, Sparkles, Loader2, AlertTriangle, FileText, Target, BarChart2, DollarSign, Lightbulb } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { generateMarketingRoadmap, type GenerateMarketingRoadmapInput, type GenerateMarketingRoadmapOutput } from '@/ai/flows/generate-marketing-roadmap';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const COMPLETION_KEY = 'strategyBuilder_roadmapCompleted';

export default function MarketingRoadmapPage() {
  const { user, loading: authLoading, businessProfile } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [roadmap, setRoadmap] = useState<GenerateMarketingRoadmapOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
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

  if (authLoading || !user) {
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

      {roadmap && (
        <Card className="shadow-xl border-accent/30 mt-8">
            <CardHeader>
                <div className="flex items-center space-x-3">
                    <Sparkles className="w-8 h-8 text-accent" />
                    <CardTitle className="text-2xl font-bold text-accent font-dmSans">Your Custom Marketing Roadmap</CardTitle>
                </div>
                 <CardDescription className="text-md text-muted-foreground pt-2">
                    {roadmap.executiveSummary}
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <Accordion type="single" collapsible className="w-full space-y-3" defaultValue="phase-0">
                  {roadmap.phases.map((phase, index) => (
                    <AccordionItem value={`phase-${index}`} key={`phase-${index}`} className="bg-card border rounded-lg shadow-sm">
                      <AccordionTrigger className="px-4 py-3 text-left hover:no-underline text-lg">
                        <div className="flex items-center space-x-3 w-full">
                           <span className="flex items-center justify-center bg-accent text-accent-foreground rounded-full h-8 w-8 font-bold shrink-0">{index + 1}</span>
                           <div className="flex flex-col items-start">
                             <span className="font-semibold text-primary">{phase.phaseName}</span>
                             <span className="text-sm text-muted-foreground font-normal">{phase.objective}</span>
                           </div>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-4 pb-4 pt-1 space-y-4">
                        <div>
                          <h4 className="font-semibold text-primary flex items-center mb-2"><FileText className="w-4 h-4 mr-2"/>Key Activities</h4>
                          <ul className="list-disc list-outside pl-5 space-y-2 text-muted-foreground">
                            {phase.activities.map((act, i) => (
                              <li key={i}>
                                <strong className="text-foreground">{act.activity}:</strong> {act.description}
                              </li>
                            ))}
                          </ul>
                        </div>
                         <div>
                          <h4 className="font-semibold text-primary flex items-center mb-2"><Target className="w-4 h-4 mr-2"/>KPIs to Track</h4>
                          <div className="flex flex-wrap gap-2">
                            {phase.kpis.map((kpi, i) => (
                               <div key={i} className="flex items-center text-sm p-2 bg-secondary rounded-md">
                                <BarChart2 className="w-4 h-4 mr-2 text-primary/80"/>
                                <span className="text-secondary-foreground">{kpi}</span>
                               </div>
                            ))}
                          </div>
                        </div>
                         <div>
                          <h4 className="font-semibold text-primary flex items-center mb-2"><DollarSign className="w-4 h-4 mr-2"/>Budget & Resources</h4>
                           <p className="text-sm text-muted-foreground">{phase.budgetConsiderations}</p>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
                {roadmap.overallRecommendations && (
                    <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                        <h4 className="font-semibold text-primary flex items-center mb-2"><Lightbulb className="w-4 h-4 mr-2"/>Final Recommendations</h4>
                        <p className="text-sm text-muted-foreground">{roadmap.overallRecommendations}</p>
                    </div>
                )}
            </CardContent>
        </Card>
      )}
    </div>
  );
}
