
'use client';

import { useEffect, useTransition } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  targetAudience: z.string().max(500, { message: 'Target audience must be 500 characters or less.' }).optional().or(z.literal('')),
  marketingGoals: z.string().max(500, { message: 'Marketing goals must be 500 characters or less.' }).optional().or(z.literal('')),
  competitors: z.string().max(500, { message: 'Competitors description must be 500 characters or less.' }).optional().or(z.literal('')),
  uniqueSellingProposition: z.string().max(500, { message: 'USP must be 500 characters or less.' }).optional().or(z.literal('')),
});

type ProfileFormData = z.infer<typeof profileSchema>;

interface BusinessProfileFormProps {
  initialProfile: BusinessProfile | null; // Can be null if not yet fetched or doesn't exist
}

export default function BusinessProfileForm({ initialProfile }: BusinessProfileFormProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const { setBusinessProfileState, user } = useAuth(); // Get user to ensure actions are tied to the right (mock) ID

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    // Set default values based on initialProfile or empty strings
    // This ensures the form is controlled even if initialProfile is null
    defaultValues: {
      name: initialProfile?.name || '',
      niche: initialProfile?.niche || '',
      product: initialProfile?.product || '',
      tone: initialProfile?.tone || '',
      targetAudience: initialProfile?.targetAudience || '',
      marketingGoals: initialProfile?.marketingGoals || '',
      competitors: initialProfile?.competitors || '',
      uniqueSellingProposition: initialProfile?.uniqueSellingProposition || '',
    },
  });

  // Effect to reset form when initialProfile changes (e.g., after fetching or saving)
  useEffect(() => {
    console.log("[BusinessProfileForm_useEffect] initialProfile changed:", initialProfile);
    // Reset form with new initialProfile data or empty strings if initialProfile is null
    form.reset({
      name: initialProfile?.name || '',
      niche: initialProfile?.niche || '',
      product: initialProfile?.product || '',
      tone: initialProfile?.tone || '',
      targetAudience: initialProfile?.targetAudience || '',
      marketingGoals: initialProfile?.marketingGoals || '',
      competitors: initialProfile?.competitors || '',
      uniqueSellingProposition: initialProfile?.uniqueSellingProposition || '',
    });
  }, [initialProfile, form]); // form.reset is stable, dependency is on initialProfile

  const onSubmit: SubmitHandler<ProfileFormData> = async (data) => {
    console.log("[BusinessProfileForm_onSubmit] Form submitted with data:", data);
    if (!user?.uid) {
        toast({ title: 'Error', description: 'User not identified. Cannot save profile.', variant: 'destructive'});
        return;
    }

    startTransition(async () => {
      // Ensure the profile data includes the user's ID for saving, though saveBusinessProfile uses MOCK_ID internally for now
      const profileToSave: BusinessProfile = { ...data, id: user.uid }; 
      
      const result = await saveBusinessProfile(profileToSave);
      if (result.success && result.data) {
        toast({
          title: 'Profile Saved!',
          description: 'Your business information has been updated.',
        });
        // Update the AuthContext with the newly saved profile data
        // This will cause initialProfile prop to change, triggering the useEffect to reset form fields
        setBusinessProfileState(result.data); 
        console.log("[BusinessProfileForm_onSubmit] Profile saved successfully. Context updated.");
      } else {
        toast({
          title: 'Save Failed',
          description: result.message || 'Could not save your profile. Check server logs for details.',
          variant: 'destructive',
        });
        console.error("[BusinessProfileForm_onSubmit] Save failed. Result:", result);
      }
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
        <FormField
          control={form.control}
          name="tone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Brand Tone</FormLabel>
              <FormControl>
                <Textarea rows={2} placeholder="e.g., Friendly, professional, witty" {...field} disabled={isPending} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="targetAudience"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Target Audience</FormLabel>
              <FormControl>
                <Textarea rows={3} placeholder="Describe your ideal customers (e.g., demographics, interests, pain points)" {...field} disabled={isPending} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="marketingGoals"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Marketing Goals</FormLabel>
              <FormControl>
                <Textarea rows={3} placeholder="What do you want to achieve with your marketing? (e.g., Increase brand awareness, generate leads, drive sales)" {...field} disabled={isPending} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="competitors"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Key Competitors</FormLabel>
              <FormControl>
                <Textarea rows={3} placeholder="List or describe your main competitors and their strengths/weaknesses" {...field} disabled={isPending} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="uniqueSellingProposition"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Unique Selling Proposition (USP)</FormLabel>
              <FormControl>
                <Textarea rows={3} placeholder="What makes your business/product unique and stand out from competitors?" {...field} disabled={isPending} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full sm:w-auto" disabled={isPending || !user}>
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isPending ? 'Saving...' : 'Save Profile'}
        </Button>
         {!user && <p className="text-sm text-destructive">User session not found. Cannot save profile.</p>}
      </form>
    </Form>
  );
}
