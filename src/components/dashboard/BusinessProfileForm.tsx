'use client';

import { useEffect, useTransition } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
// Label is not directly used here, FormLabel from '@/components/ui/form' handles it.
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { saveBusinessProfile } from '@/actions/profile';
import type { BusinessProfile } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';

// Define the schema for form validation
const profileSchema = z.object({
  name: z.string().min(2, { message: 'Business name must be at least 2 characters.' }).max(100, { message: 'Business name must be 100 characters or less.' }).optional().or(z.literal('')),
  niche: z.string().min(3, { message: 'Niche must be at least 3 characters.' }).max(150, { message: 'Niche must be 150 characters or less.' }).optional().or(z.literal('')),
  product: z.string().min(3, { message: 'Product/Service must be at least 3 characters.' }).max(200, { message: 'Product/Service must be 200 characters or less.' }).optional().or(z.literal('')),
  tone: z.string().min(3, { message: 'Brand tone must be at least 3 characters.' }).max(100, { message: 'Brand tone must be 100 characters or less.' }).optional().or(z.literal('')),
  targetAudience: z.string().max(1000, { message: 'Target audience description must be 1000 characters or less.' }).optional().or(z.literal('')),
  audiencePainPoints: z.string().max(1000, { message: 'Audience pain points must be 1000 characters or less.' }).optional().or(z.literal('')),
  marketingGoals: z.string().max(500, { message: 'Marketing goals must be 500 characters or less.' }).optional().or(z.literal('')),
  competitors: z.string().max(500, { message: 'Competitors description must be 500 characters or less.' }).optional().or(z.literal('')),
  uniqueSellingProposition: z.string().max(1000, { message: 'USP must be 1000 characters or less.' }).optional().or(z.literal('')),
  brandVoice: z.string().max(500, { message: 'Brand voice must be 500 characters or less.' }).optional().or(z.literal('')),
  brandPillars: z.string().max(1000, { message: 'Brand pillars/strategy must be 1000 characters or less.' }).optional().or(z.literal('')),
  visualIdentityNotes: z.string().max(1000, { message: 'Visual identity notes must be 1000 characters or less.' }).optional().or(z.literal('')),
  customPromptsOrNotes: z.string().max(2000, { message: 'Custom prompts/notes must be 2000 characters or less.' }).optional().or(z.literal('')),
});

type ProfileFormData = z.infer<typeof profileSchema>;

interface BusinessProfileFormProps {
  initialProfile: BusinessProfile | null; // Can be null if not yet fetched or doesn't exist
}

export default function BusinessProfileForm({ initialProfile }: BusinessProfileFormProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const { setBusinessProfileState, user } = useAuth(); // Get user to ensure actions are tied to the right ID

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: initialProfile?.name || '',
      niche: initialProfile?.niche || '',
      product: initialProfile?.product || '',
      tone: initialProfile?.tone || '',
      targetAudience: initialProfile?.targetAudience || '',
      audiencePainPoints: initialProfile?.audiencePainPoints || '',
      marketingGoals: initialProfile?.marketingGoals || '',
      competitors: initialProfile?.competitors || '',
      uniqueSellingProposition: initialProfile?.uniqueSellingProposition || '',
      brandVoice: initialProfile?.brandVoice || '',
      brandPillars: initialProfile?.brandPillars || '',
      visualIdentityNotes: initialProfile?.visualIdentityNotes || '',
      customPromptsOrNotes: initialProfile?.customPromptsOrNotes || '',
    },
  });

  useEffect(() => {
    form.reset({
      name: initialProfile?.name || '',
      niche: initialProfile?.niche || '',
      product: initialProfile?.product || '',
      tone: initialProfile?.tone || '',
      targetAudience: initialProfile?.targetAudience || '',
      audiencePainPoints: initialProfile?.audiencePainPoints || '',
      marketingGoals: initialProfile?.marketingGoals || '',
      competitors: initialProfile?.competitors || '',
      uniqueSellingProposition: initialProfile?.uniqueSellingProposition || '',
      brandVoice: initialProfile?.brandVoice || '',
      brandPillars: initialProfile?.brandPillars || '',
      visualIdentityNotes: initialProfile?.visualIdentityNotes || '',
      customPromptsOrNotes: initialProfile?.customPromptsOrNotes || '',
    });
  }, [initialProfile, form]);

  const onSubmit: SubmitHandler<ProfileFormData> = async (data) => {
    if (!user?.uid) {
        toast({ title: 'Error', description: 'User not identified. Cannot save profile.', variant: 'destructive'});
        return;
    }

    startTransition(async () => {
      const profileToSave: BusinessProfile = {
        id: user.uid,
        name: data.name ?? '',
        niche: data.niche ?? '',
        product: data.product ?? '',
        tone: data.tone ?? '',
        targetAudience: data.targetAudience ?? '',
        audiencePainPoints: data.audiencePainPoints ?? '',
        marketingGoals: data.marketingGoals ?? '',
        competitors: data.competitors ?? '',
        uniqueSellingProposition: data.uniqueSellingProposition ?? '',
        brandVoice: data.brandVoice ?? '',
        brandPillars: data.brandPillars ?? '',
        visualIdentityNotes: data.visualIdentityNotes ?? '',
        customPromptsOrNotes: data.customPromptsOrNotes ?? '',
    };
      
      const result = await saveBusinessProfile(profileToSave, user.uid);
      if (result.success && result.data) {
        toast({
          title: 'Profile Saved!',
          description: 'Your business information has been updated.',
        });
        setBusinessProfileState(result.data); 
      } else {
        toast({
          title: 'Save Failed',
          description: result.message || 'Could not save your profile.',
          variant: 'destructive',
        });
      }
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4"> {/* Reduced overall space-y for tighter group boxes */}
        <div className="border rounded-md p-4 shadow-sm bg-card">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Business Name</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Sparkle Clean Co., Artisan Coffee Roasters, Quantum Leap Tech" {...field} disabled={isPending} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="border rounded-md p-4 shadow-sm bg-card">
          <FormField
            control={form.control}
            name="niche"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Business Niche</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Sustainable fashion for millennials, SaaS for small businesses, local artisanal bakery" {...field} disabled={isPending} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="border rounded-md p-4 shadow-sm bg-card">
          <FormField
            control={form.control}
            name="product"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Main Product/Service</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Organic cotton t-shirts, AI-powered project management tool, sourdough bread" {...field} disabled={isPending} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="border rounded-md p-4 shadow-sm bg-card">
          <FormField
            control={form.control}
            name="tone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Desired Marketing Tone</FormLabel>
                <FormControl>
                  <Textarea rows={2} placeholder="e.g., Friendly & approachable, professional & authoritative, witty & humorous, inspiring & motivational" {...field} disabled={isPending} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="border rounded-md p-4 shadow-sm bg-card">
          <FormField
            control={form.control}
            name="brandVoice"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Brand Voice</FormLabel>
                <FormControl>
                  <Textarea rows={3} placeholder="Describe the personality of your brand. If your brand were a person, who would it be? (e.g., A helpful expert, a quirky best friend, a wise mentor, a bold innovator)" {...field} disabled={isPending} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="border rounded-md p-4 shadow-sm bg-card">
          <FormField
            control={form.control}
            name="targetAudience"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Target Audience Demographics & Psychographics</FormLabel>
                <FormControl>
                  <Textarea rows={3} placeholder="Who is your ideal customer? Be specific. (e.g., 25-35 year old urban professionals, work in tech, value sustainability, love hiking and specialty coffee, read 'Wired' magazine)" {...field} disabled={isPending} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="border rounded-md p-4 shadow-sm bg-card">
          <FormField
            control={form.control}
            name="audiencePainPoints"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Audience Pain Points & Needs</FormLabel>
                <FormControl>
                  <Textarea rows={3} placeholder="What specific problems does your audience face that you solve? (e.g., 'They struggle to find high-quality, eco-friendly clothing', 'They are overwhelmed by managing projects with too many tools')" {...field} disabled={isPending} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="border rounded-md p-4 shadow-sm bg-card">
          <FormField
            control={form.control}
            name="marketingGoals"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Marketing Goals</FormLabel>
                <FormControl>
                  <Textarea rows={3} placeholder="What are your top 1-3 marketing objectives? (e.g., Increase brand awareness in the market, generate 50 qualified leads per month, build an email list of 10,000 subscribers)" {...field} disabled={isPending} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="border rounded-md p-4 shadow-sm bg-card">
          <FormField
            control={form.control}
            name="brandPillars"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Brand Pillars / Core Strategy</FormLabel>
                <FormControl>
                  <Textarea rows={4} placeholder="What are the 3-5 core concepts or values that define your brand? (e.g., 1. Sustainability: Use only recycled materials. 2. Innovation: Always be on the cutting edge. 3. Customer Delight: Exceed expectations with every interaction.)" {...field} disabled={isPending} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="border rounded-md p-4 shadow-sm bg-card">
          <FormField
            control={form.control}
            name="uniqueSellingProposition"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Unique Selling Proposition (USP) / Why Choose You?</FormLabel>
                <FormControl>
                  <Textarea rows={4} placeholder="What makes you unique? Be concrete. (e.g., 'We are the only company that uses patented X technology for 2x faster results', 'Our customer service is available 24/7 with real humans', 'Every purchase funds a social cause')" {...field} disabled={isPending} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="border rounded-md p-4 shadow-sm bg-card">
          <FormField
            control={form.control}
            name="competitors"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Key Competitors & Your Differentiation</FormLabel>
                <FormControl>
                  <Textarea rows={3} placeholder="List 2-3 main competitors. What do they do well? Where do they fall short? (e.g., 'Competitor A has a lower price, but their quality is poor. Competitor B has good quality, but their design is outdated.')" {...field} disabled={isPending} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="border rounded-md p-4 shadow-sm bg-card">
          <FormField
            control={form.control}
            name="visualIdentityNotes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Visual Identity Notes</FormLabel>
                <FormControl>
                  <Textarea rows={4} placeholder="Describe your brand's look and feel. (e.g., Colors: Earthy tones (greens, browns). Fonts: Modern sans-serif like 'Inter'. Imagery: Bright, authentic photos of people using our product in nature. Vibe: Minimalist, clean, and warm.)" {...field} disabled={isPending} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="border rounded-md p-4 shadow-sm bg-card">
          <FormField
            control={form.control}
            name="customPromptsOrNotes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>My Custom Prompts / Notes</FormLabel>
                <FormControl>
                  <Textarea rows={5} placeholder="This is your personal scratchpad. Store your favorite AI prompts, content ideas, or quick notes here. (e.g., 'Prompt for Instagram: Write 3 captions about the benefits of our main product for busy moms.')" {...field} disabled={isPending} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <Button type="submit" className="w-full sm:w-auto mt-6" disabled={isPending || !user}> {/* Added mt-6 for spacing before button */}
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isPending ? 'Saving...' : 'Save Profile'}
        </Button>
         {!user && <p className="text-sm text-destructive">User session not found. Cannot save profile.</p>}
      </form>
    </Form>
  );
}
