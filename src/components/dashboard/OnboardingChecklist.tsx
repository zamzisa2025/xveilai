
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { User, Sparkles, Compass, Link2, Rocket, X } from 'lucide-react';
import type { BusinessProfile } from '@/types';
import { Progress } from '@/components/ui/progress';

interface OnboardingChecklistProps {
  businessProfile: BusinessProfile | null;
}

export default function OnboardingChecklist({ businessProfile }: OnboardingChecklistProps) {
  const [isVisible, setIsVisible] = useState(true);

  const steps = [
    {
      icon: <User className="w-5 h-5 text-primary" />,
      title: 'Complete Your Business Profile',
      description: "This is the brain of the AI. Fill this out first for the best results.",
      link: '/dashboard#profile', // Link to an anchor if possible, otherwise just the page
      isComplete: !!businessProfile?.name, // Mark as complete if name exists
    },
    {
      icon: <Sparkles className="w-5 h-5 text-primary" />,
      title: 'Generate Your First AI Prompts',
      description: "See the magic happen! Get content ideas tailored to your brand.",
      link: '/ai-prompts',
      isComplete: false, // This would require more complex state tracking
    },
    {
      icon: <Compass className="w-5 h-5 text-primary" />,
      title: 'Explore the Strategy Builder',
      description: "Craft a high-level marketing plan in minutes.",
      link: '/strategy-builder',
      isComplete: false,
    },
    {
      icon: <Link2 className="w-5 h-5 text-primary" />,
      title: 'Connect a Social Account',
      description: "Start tracking your analytics and unlock deeper insights.",
      link: '/analytics-dashboard',
      isComplete: false,
    },
  ];

  const completedCount = steps.filter(step => step.isComplete).length;
  const progressPercentage = (completedCount / steps.length) * 100;

  if (!isVisible) {
    return null;
  }

  // Only show the full checklist if the profile is not complete
  if (businessProfile?.name && businessProfile?.niche) {
    return null;
  }


  return (
    <Card className="shadow-lg border-2 border-primary/20 relative">
      <CardHeader>
        <div className="flex items-center space-x-3">
            <Rocket className="w-8 h-8 text-primary" />
            <CardTitle className="text-2xl font-bold text-primary font-dmSans">Welcome to xveilai! Let's Get Started.</CardTitle>
        </div>
        <CardDescription>
          Follow these simple steps to unlock the full power of your AI marketing co-pilot.
        </CardDescription>
        <Button 
            variant="ghost" 
            size="icon" 
            className="absolute top-4 right-4 h-8 w-8 text-muted-foreground hover:text-foreground"
            onClick={() => setIsVisible(false)}
            aria-label="Dismiss onboarding checklist"
        >
            <X className="w-5 h-5" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <Progress value={progressPercentage} className="mb-6 h-2" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {steps.map((step, index) => (
            <Link href={step.link} key={index} passHref>
                <div className="flex items-start space-x-4 p-4 rounded-lg border bg-card hover:bg-secondary/50 transition-colors cursor-pointer h-full">
                    <div className="flex-shrink-0 pt-1">
                        <Checkbox checked={step.isComplete} aria-hidden="true" tabIndex={-1} />
                    </div>
                    <div>
                        <h4 className="font-semibold text-foreground">{step.title}</h4>
                        <p className="text-sm text-muted-foreground">{step.description}</p>
                    </div>
                </div>
            </Link>
            ))}
        </div>
      </CardContent>
    </Card>
  );
}
