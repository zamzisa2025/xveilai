'use client';

import { useState, useTransition, useEffect } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import type { GenerateMarketingPromptsInput, GenerateMarketingPromptsOutput } from '@/ai/flows/generate-marketing-prompts';
import { generateMarketingPrompts } from '@/ai/flows/generate-marketing-prompts';
import type { BusinessProfile } from '@/types';
import PromptResults from './PromptResults';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';


const promptGenSchema = z.object({
  businessName: z.string().min(1, { message: 'Business name is required.' }),
  businessNiche: z.string().min(1, { message: 'Business niche is required.' }),
  businessProduct: z.string().min(1, { message: 'Product/Service is required.' }),
  marketingTone: z.string().min(1, { message: 'Marketing tone is required.' }),
});

type PromptGenFormData = z.infer<typeof promptGenSchema>;

interface PromptGeneratorFormProps {
  initialBusinessProfile: BusinessProfile | null;
}

export default function PromptGeneratorForm({ initialBusinessProfile }: PromptGeneratorFormProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [promptResults, setPromptResults] = useState<GenerateMarketingPromptsOutput | null>(null);

  const form = useForm<PromptGenFormData>({
    resolver: zodResolver(promptGenSchema),
    defaultValues: {
      businessName: initialBusinessProfile?.name || '',
      businessNiche: initialBusinessProfile?.niche || '',
      businessProduct: initialBusinessProfile?.product || '',
      marketingTone: initialBusinessProfile?.tone || '',
    },
  });

  useEffect(() => {
    if (initialBusinessProfile) {
      form.reset({
        businessName: initialBusinessProfile.name,
        businessNiche: initialBusinessProfile.niche,
        businessProduct: initialBusinessProfile.product,
        marketingTone: initialBusinessProfile.tone,
      });
    }
  }, [initialBusinessProfile, form]);

  const onSubmit: SubmitHandler<PromptGenFormData> = async (data) => {
    setPromptResults(null); // Clear previous results
    startTransition(async () => {
      try {
        const result = await generateMarketingPrompts(data as GenerateMarketingPromptsInput);
        setPromptResults(result);
        toast({
          title: 'Prompts Generated!',
          description: 'Review your new marketing prompts below.',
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

  return (
    <div className="space-y-8">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-primary font-dmSans">Generate Marketing Prompts</CardTitle>
          <CardDescription>Fill in your business details, and our AI will suggest creative marketing prompts.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="businessName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Your Business Name" {...field} disabled={isPending} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="businessNiche"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Niche</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Sustainable fashion for millennials" {...field} disabled={isPending} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="businessProduct"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Main Product/Service</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Organic cotton t-shirts" {...field} disabled={isPending} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="marketingTone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Desired Marketing Tone</FormLabel>
                    <FormControl>
                      <Textarea placeholder="e.g., Playful, informative, inspiring" {...field} disabled={isPending} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full sm:w-auto" disabled={isPending}>
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Generate Prompts
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {isPending && (
        <div className="flex justify-center items-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="ml-2 text-muted-foreground">Generating your prompts...</p>
        </div>
      )}

      {promptResults && <PromptResults results={promptResults} />}
    </div>
  );
}
