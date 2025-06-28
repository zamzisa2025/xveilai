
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
  name: z.string().min(2, { message: 'Business name must be at least 2 characters.' }).max(100, { message: 'Business name must be 100 characters or less.' }),
  niche: z.string().min(3, { message: 'Niche must be at least 3 characters.' }).max(150, { message: 'Niche must be 150 characters or less.' }),
  product: z.string().min(3, { message: 'Product/Service must be at least 3 characters.' }).max(200, { message: 'Product/Service must be 200 characters or less.' }),
  tone: z.string().min(3, { message: 'Brand tone must be at least 3 characters.' }).max(100, { message: 'Brand tone must be 100 characters or less.' }),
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
    console.log("[BusinessProfileForm_useEffect_Expanded] initialProfile changed:", initialProfile);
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
    console.log("[BusinessProfileForm_onSubmit_Expanded] Form submitted with data:", data);
    if (!user?.uid) {
        toast({ title: 'Error', description: 'User not identified. Cannot save profile.', variant: 'destructive'});
        return;
    }

    startTransition(async () => {
      const profileToSave: BusinessProfile = { ...data, id: user.uid }; 
      
      const result = await saveBusinessProfile(profileToSave, user.uid);
      if (result.success && result.data) {
        toast({
          title: 'Profile Saved!',
          description: 'Your business information has been updated.',
        });
        setBusinessProfileState(result.data); 
        console.log("[BusinessProfileForm_onSubmit_Expanded] Profile saved successfully. Context updated.");
      } else {
        toast({
          title: 'Save Failed',
          description: result.message || 'Could not save your profile.',
          variant: 'destructive',
        });
        console.error("[BusinessProfileForm_onSubmit_Expanded] Save failed. Result:", result);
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
                  <Input placeholder="e.g., Sparkle Clean Co." {...field} disabled={isPending} />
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
                  <Input placeholder="e.g., Eco-friendly home cleaning services" {...field} disabled={isPending} />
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
                  <Input placeholder="e.g., Deep cleaning subscription" {...field} disabled={isPending} />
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
                  <Textarea rows={2} placeholder="e.g., Friendly, professional, witty, inspiring, informative" {...field} disabled={isPending} />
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
                  <Textarea rows={3} placeholder="Describe the personality and voice of your brand. How does it speak to customers? (e.g., Authoritative & expert, caring & empathetic, humorous & quirky)" {...field} disabled={isPending} />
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
                  <Textarea rows={3} placeholder="Describe your ideal customers (e.g., age, gender, location, occupation, interests, values, lifestyle)" {...field} disabled={isPending} />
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
                  <Textarea rows={3} placeholder="What problems, challenges, or unmet needs does your target audience have that your product/service addresses?" {...field} disabled={isPending} />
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
                  <Textarea rows={3} placeholder="What do you want to achieve with your marketing? (e.g., Increase brand awareness by X%, generate Y leads per month, drive Z sales)" {...field} disabled={isPending} />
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
                  <Textarea rows={4} placeholder="What are the 3-5 core values, principles, or key messages that define your brand strategy? (e.g., Sustainability, Innovation, Customer Delight, Community Focus)" {...field} disabled={isPending} />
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
                  <Textarea rows={4} placeholder="What makes your business/product unique and stand out from competitors? Why should customers choose you over others? (e.g., Patented technology, exceptional customer service, unique ingredient, ethical sourcing)" {...field} disabled={isPending} />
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
                  <Textarea rows={3} placeholder="List your main competitors. What are their strengths/weaknesses? How do you differentiate from them?" {...field} disabled={isPending} />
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
                  <Textarea rows={4} placeholder="Describe your brand's visual elements. (e.g., Logo description, primary/secondary colors, font styles, imagery style - modern, vintage, minimalist)" {...field} disabled={isPending} />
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
                  <Textarea rows={5} placeholder="Jot down your favorite AI prompts, marketing ideas, or any notes you want to quickly access and copy." {...field} disabled={isPending} />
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
