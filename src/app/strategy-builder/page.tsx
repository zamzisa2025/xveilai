
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Compass, FileText, Target, Route, CheckSquare } from 'lucide-react';
import ProgressCard from '@/components/strategy-builder/ProgressCard';
import { getCrmChecklistProgress } from '@/actions/crmProgress';
import type { CrmChecklistProgress } from '@/types';

// Define keys for tracking completion in localStorage
const COMPLETION_KEYS = {
  discovery: 'strategyBuilder_discoveryCompleted',
  goals: 'strategyBuilder_goalsCompleted',
  roadmap: 'strategyBuilder_roadmapCompleted',
};

export default function StrategyBuilderPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [progress, setProgress] = useState(0);
  const [loadingProgress, setLoadingProgress] = useState(true);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      // No redirection needed in dev mode with mock user
      // if (USE_REAL_AUTH) router.push('/login'); 
    } else {
      calculateProgress();
    }
  }, [user, loading]);

  const calculateProgress = async () => {
    setLoadingProgress(true);
    let completedSections = 0;
    
    // 1. Check Discovery Questionnaire
    if (localStorage.getItem(COMPLETION_KEYS.discovery) === 'true') {
      completedSections++;
    }

    // 2. Check Set Your Goals
    if (localStorage.getItem(COMPLETION_KEYS.goals) === 'true') {
      completedSections++;
    }

    // 3. Check Marketing Roadmap
    if (localStorage.getItem(COMPLETION_KEYS.roadmap) === 'true') {
      completedSections++;
    }
    
    // 4. Check CRM Best Practices
    try {
      if (user?.uid) {
        const crmProgress: CrmChecklistProgress | null = await getCrmChecklistProgress(user.uid);
        if (crmProgress && Object.values(crmProgress).some(val => val === true)) {
          completedSections++;
        }
      }
    } catch (error) {
      console.error("Failed to fetch CRM progress:", error);
    }

    setProgress((completedSections / 4) * 100);
    setLoadingProgress(false);
  };


  if (loading || (!user && typeof window !== 'undefined') || loadingProgress) {
    return <LoadingSpinner message="Loading Strategy Builder..." />;
  }

  const strategySections = [
    {
      title: 'Discovery Questionnaire',
      description: 'Understand your brand, market, and competitors to build a solid foundation for your strategy.',
      link: '/strategy-builder/discovery-questionnaire',
      icon: <FileText className="w-6 h-6" style={{ color: '#00fff9' }} />,
    },
    {
      title: 'Set Your Goals',
      description: 'Define clear, measurable objectives for your marketing efforts with AI-powered suggestions.',
      link: '/strategy-builder/set-your-goals',
      icon: <Target className="w-6 h-6" style={{ color: '#00fff9' }} />,
    },
    {
      title: 'Marketing Roadmap',
      description: 'Develop a strategic plan with actionable steps and timelines, drafted with AI assistance.',
      link: '/strategy-builder/marketing-roadmap',
      icon: <Route className="w-6 h-6" style={{ color: '#00fff9' }} />,
    },
    {
      title: 'CRM Best Practices',
      description: 'Learn how to effectively manage customer relationships with a comprehensive checklist and tips.',
      link: '/strategy-builder/crm-best-practices',
      icon: <CheckSquare className="w-6 h-6" style={{ color: '#00fff9' }} />,
    },
  ];

  return (
    <div className="container mx-auto py-8 px-4 space-y-12">
      <Card className="shadow-lg border-none">
        <CardHeader className="text-center">
          <Compass className="w-16 h-16 text-primary mx-auto mb-4" />
          <CardTitle className="text-3xl font-bold text-primary font-dmSans">Strategy Builder Hub</CardTitle>
          <CardDescription className="text-lg text-muted-foreground">
            Craft a winning marketing strategy with our guided tools and insights.
          </CardDescription>
        </CardHeader>
      </Card>

      <ProgressCard progress={progress} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {strategySections.map((section) => (
          <Card key={section.title} className="border-none shadow-2xl hover:shadow-2xl transition-shadow duration-300 flex flex-col">
            <CardHeader>
              <div className="flex items-center space-x-3 mb-3">
                {section.icon}
                <CardTitle className="text-xl font-semibold text-primary font-dmSans">{section.title}</CardTitle>
              </div>
              <CardDescription className="text-sm text-muted-foreground flex-grow">{section.description}</CardDescription>
            </CardHeader>
            <CardContent className="mt-auto">
              <Button asChild className="w-full text-white" style={{ backgroundColor: '#00b8ff' }}
                onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#00a0e0')}
                onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#00b8ff')}
              >
                <Link href={section.link}>Go to {section.title}</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
