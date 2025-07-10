'use client';

import { useState, useTransition } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import type { GenerateMarketingPromptsInput, GenerateMarketingPromptsOutput } from '@/ai/flows/generate-marketing-prompts';
import { generateMarketingPrompts } from '@/ai/flows/generate-marketing-prompts';
import type { BusinessProfile } from '@/types';
import PromptResults from './PromptResults';
import { Loader2, AlertTriangle, Lightbulb } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

const promptGenSchema = z.object({
  topic: z.string().optional(),
});

type PromptGenFormData = z.infer<typeof promptGenSchema>;

interface PromptGeneratorFormProps {
  businessProfile: BusinessProfile | null;
}

export default function PromptGeneratorForm({ businessProfile }: PromptGeneratorFormProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [promptResults, setPromptResults] = useState<GenerateMarketingPromptsOutput | null>(null);

  const form = useForm<PromptGenFormData>({
    resolver: zodResolver(promptGenSchema),
    defaultValues: {
      topic: '',
    },
  });

  const onSubmit: SubmitHandler<PromptGenFormData> = async (data) => {
    if (!businessProfile || !businessProfile.niche || !businessProfile.product) {
        toast({
            title: 'Complete Your Profile First',
            description: 'Please provide at least a business niche and product in your main profile to generate prompts.',
            variant: 'destructive',
        });
        return;
    }

    setPromptResults(null); // Clear previous results
    startTransition(async () => {
      try {
        const input: GenerateMarketingPromptsInput = {
            businessNiche: businessProfile.niche,
            businessProduct: businessProfile.product,
            brandVoice: businessProfile.brandVoice || businessProfile.tone,
            targetAudience: businessProfile.targetAudience,
            marketingGoals: businessProfile.marketingGoals,
            uniqueSellingProposition: businessProfile.uniqueSellingProposition,
            topic: data.topic,
        };

        const result = await generateMarketingPrompts(input);
        setPromptResults(result);
        toast({
          title: 'Prompts Generated!',
          description: 'Review your new strategic marketing prompts below.',
        });
      } catch (error) {
        console.error("Error generating prompts:", error);
        toast({
          title: 'Generation Failed',
          description: (error as Error).message || 'Could not generate prompts.',
          variant: 'destructive',
        });
      }
    });
  };

  const isProfileIncomplete = !businessProfile || !businessProfile.niche || !businessProfile.product || !businessProfile.marketingGoals;

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-primary font-dmSans">Strategic Prompt Generator</CardTitle>
          <CardDescription>
            The AI uses your full Business Profile to generate strategic prompts.
            Optionally, add a specific topic below to focus the content.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="topic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Specific Topic (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Summer sale, new feature launch, a specific holiday" {...field} disabled={isPending || isProfileIncomplete} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full sm:w-auto" disabled={isPending || isProfileIncomplete}>
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Generate Prompts
              </Button>
            </form>
          </Form>
           {isProfileIncomplete && (
            <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 flex items-start">
              <AlertTriangle className="h-5 w-5 mr-3 mt-1 shrink-0" />
              <div>
                <h4 className="font-semibold">Your Business Profile is Incomplete</h4>
                <p className="text-sm">Please fill out the Niche, Product, and Marketing Goals in your profile to enable the prompt generator.</p>
                <Button asChild variant="link" className="p-0 h-auto text-amber-900 font-semibold mt-1">
                  <Link href="/dashboard">Go to Business Profile</Link>
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      
      <Card>
          <CardHeader>
            <CardTitle className="text-xl font-bold text-primary font-dmSans flex items-center">
                <Lightbulb className="w-6 h-6 mr-2 text-accent" />
                Using Your Business Profile
            </CardTitle>
            <CardDescription>
                This tool now pulls data directly from your main Business Profile to ensure all suggestions are strategically aligned. The more detailed your profile, the better the AI's suggestions will be.
            </CardDescription>
          </CardHeader>
      </Card>


      {isPending && (
        <div className="flex justify-center items-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="ml-2 text-muted-foreground">Generating your strategic prompts...</p>
        </div>
      )}

      {promptResults && <PromptResults results={promptResults} />}
    </div>
  );
}
