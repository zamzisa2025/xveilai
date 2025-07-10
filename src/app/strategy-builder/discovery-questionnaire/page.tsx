
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormDescription as FormDesc, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ChevronLeft, FileText, Sparkles, Loader2, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { generateDiscoverySummary, type GenerateDiscoverySummaryInput, type GenerateDiscoverySummaryOutput } from '@/ai/flows/generate-discovery-summary';

const questionnaireSchema = z.object({
  brandStory: z.string().min(10, "Please provide some details about your brand's story.").max(2000, "Maximum 2000 characters."),
  marketPosition: z.string().min(10, "Describe your current market position.").max(2000, "Maximum 2000 characters."),
  competitors: z.string().min(10, "Tell us about your key competitors.").max(2000, "Maximum 2000 characters."),
  pastMarketing: z.string().min(10, "Share insights on past marketing efforts.").max(2000, "Maximum 2000 characters."),
  resources: z.string().min(10, "What resources are available?").max(2000, "Maximum 2000 characters."),
});

type QuestionnaireFormData = z.infer<typeof questionnaireSchema>;

const COMPLETION_KEY = 'strategyBuilder_discoveryCompleted';

export default function DiscoveryQuestionnairePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [aiSummary, setAiSummary] = useState<GenerateDiscoverySummaryOutput | null>(null);

  const form = useForm<QuestionnaireFormData>({
    resolver: zodResolver(questionnaireSchema),
    defaultValues: {
      brandStory: '',
      marketPosition: '',
      competitors: '',
      pastMarketing: '',
      resources: '',
    },
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const onSubmit: SubmitHandler<QuestionnaireFormData> = async (data) => {
    setAiSummary(null);
    startTransition(async () => {
      try {
        const result = await generateDiscoverySummary(data as GenerateDiscoverySummaryInput);
        setAiSummary(result);
        localStorage.setItem(COMPLETION_KEY, 'true'); // Mark as completed
        toast({
          title: 'AI Summary Generated!',
          description: 'Your SWOT-lite analysis is ready below.',
        });
      } catch (error) {
        console.error("Error generating AI summary:", error);
        toast({
          title: 'Summary Generation Failed',
          description: (error as Error).message || 'Could not generate summary at this time.',
          variant: 'destructive',
        });
      }
    });
  };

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
            Help us understand your business better. The more detail you provide, the more insightful your AI-generated summary will be.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="brandStory"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-lg font-semibold text-primary">Brand Story & History</FormLabel>
                    <FormControl>
                      <Textarea rows={5} placeholder="Tell us about your brand's journey, its mission, vision, and core values. What inspired its creation?" {...field} disabled={isPending} />
                    </FormControl>
                    <FormDesc>What's unique about your brand's origin and purpose?</FormDesc>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="marketPosition"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-lg font-semibold text-primary">Market Position & Target Audience</FormLabel>
                    <FormControl>
                      <Textarea rows={5} placeholder="Describe your current position in the market. Who is your ideal customer (demographics, psychographics, needs, pain points)? What makes you different?" {...field} disabled={isPending} />
                    </FormControl>
                    <FormDesc>Who are you trying to reach and where do you stand in the competitive landscape?</FormDesc>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="competitors"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-lg font-semibold text-primary">Key Competitors</FormLabel>
                    <FormControl>
                      <Textarea rows={5} placeholder="Who are your main competitors? What are their strengths and weaknesses? How do you differentiate yourself?" {...field} disabled={isPending} />
                    </FormControl>
                    <FormDesc>Understanding your competition is key to carving out your niche.</FormDesc>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="pastMarketing"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-lg font-semibold text-primary">Past Marketing Efforts</FormLabel>
                    <FormControl>
                      <Textarea rows={5} placeholder="What marketing activities have you undertaken in the past? What worked well, and what didn't? Any key learnings?" {...field} disabled={isPending} />
                    </FormControl>
                    <FormDesc>Reflecting on past efforts helps shape future strategies.</FormDesc>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="resources"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-lg font-semibold text-primary">Available Resources & Budget Overview</FormLabel>
                    <FormControl>
                      <Textarea rows={5} placeholder="What internal resources (team, skills) do you have for marketing? What's your approximate marketing budget or expectations?" {...field} disabled={isPending} />
                    </FormControl>
                    <FormDesc>Be realistic about your capacity and financial commitment.</FormDesc>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="bg-accent hover:bg-accent/90 text-accent-foreground text-lg py-3 px-6" disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Generating Summary...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-5 w-5" />
                    Generate AI Summary
                  </>
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {isPending && (
        <Card className="shadow-lg border-primary/20">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-primary flex items-center">
              <Loader2 className="mr-2 h-6 w-6 animate-spin" />
              AI is Thinking...
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Please wait while your strategic summary is being generated.</p>
          </CardContent>
        </Card>
      )}

      {aiSummary && !isPending && (
        <Card className="shadow-xl border-accent/30 mt-8">
          <CardHeader>
            <div className="flex items-center space-x-3">
                <Sparkles className="w-8 h-8 text-accent" />
                <CardTitle className="text-2xl font-bold text-accent font-dmSans">AI-Generated Strategic Summary</CardTitle>
            </div>
             <CardDescription className="text-md text-muted-foreground">
              Based on your input, here's a SWOT-lite analysis:
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {aiSummary.overallSummary && (
                 <div>
                    <h3 className="text-lg font-semibold text-primary mb-2">Overall Assessment:</h3>
                    <p className="text-foreground whitespace-pre-line">{aiSummary.overallSummary}</p>
                 </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {aiSummary.strengths && (
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                        <h4 className="text-md font-semibold text-green-700 mb-1">Strengths:</h4>
                        <p className="text-sm text-green-600 whitespace-pre-line">{aiSummary.strengths}</p>
                    </div>
                )}
                {aiSummary.weaknesses && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                        <h4 className="text-md font-semibold text-red-700 mb-1">Weaknesses:</h4>
                        <p className="text-sm text-red-600 whitespace-pre-line">{aiSummary.weaknesses}</p>
                    </div>
                )}
                {aiSummary.opportunities && (
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <h4 className="text-md font-semibold text-blue-700 mb-1">Opportunities:</h4>
                        <p className="text-sm text-blue-600 whitespace-pre-line">{aiSummary.opportunities}</p>
                    </div>
                )}
                {aiSummary.threats && (
                     <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <h4 className="text-md font-semibold text-yellow-700 mb-1">Threats:</h4>
                        <p className="text-sm text-yellow-600 whitespace-pre-line">{aiSummary.threats}</p>
                    </div>
                )}
            </div>
             {!aiSummary.overallSummary && !aiSummary.strengths && !aiSummary.weaknesses && !aiSummary.opportunities && !aiSummary.threats && (
                <div className="flex flex-col items-center justify-center text-center p-6 bg-card rounded-lg shadow-sm border">
                    <AlertTriangle className="w-12 h-12 text-amber-500 mb-4" />
                    <p className="text-lg font-semibold text-foreground">No Summary Data</p>
                    <p className="text-sm text-muted-foreground">The AI couldn't generate a detailed summary with the current information. Please try providing more details in the questionnaire.</p>
                </div>
             )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
