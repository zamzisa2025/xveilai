'use client';

import { useEffect, useState, useTransition } from 'react';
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

const profileSchema = z.object({
  name: z.string().min(2, { message: 'Business name must be at least 2 characters.' }),
  niche: z.string().min(3, { message: 'Niche must be at least 3 characters.' }),
  product: z.string().min(3, { message: 'Product/Service must be at least 3 characters.' }),
  tone: z.string().min(3, { message: 'Brand tone must be at least 3 characters.' }),
});

type ProfileFormData = z.infer<typeof profileSchema>;

interface BusinessProfileFormProps {
  initialProfile: BusinessProfile | null;
}

export default function BusinessProfileForm({ initialProfile }: BusinessProfileFormProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const { setBusinessProfileState } = useAuth(); // To update context after save

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: initialProfile?.name || '',
      niche: initialProfile?.niche || '',
      product: initialProfile?.product || '',
      tone: initialProfile?.tone || '',
    },
  });

  useEffect(() => {
    if (initialProfile) {
      form.reset({
        name: initialProfile.name,
        niche: initialProfile.niche,
        product: initialProfile.product,
        tone: initialProfile.tone,
      });
    }
  }, [initialProfile, form]);

  const onSubmit: SubmitHandler<ProfileFormData> = async (data) => {
    startTransition(async () => {
      const result = await saveBusinessProfile(data);
      if (result.success && result.data) {
        toast({
          title: 'Profile Saved!',
          description: 'Your business information has been updated.',
        });
        setBusinessProfileState(result.data); // Update context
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
                <Textarea placeholder="e.g., Friendly, professional, witty" {...field} disabled={isPending} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full sm:w-auto" disabled={isPending}>
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Profile
        </Button>
      </form>
    </Form>
  );
}
