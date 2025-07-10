'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Compass, FileText, Target, CheckSquare, Route } from 'lucide-react';
import ProgressCard from '@/components/strategy-builder/ProgressCard';

export default function StrategyBuilderPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.push('/login');
    }
  }, [user, loading, router]);


  if (loading || (!user && typeof window !== 'undefined')) {
    return <LoadingSpinner message="Loading Strategy Builder..." />;
  }

  const strategySections = [
    {
      title: 'Discovery Questionnaire',
      description: 'The Business Profile on your dashboard now serves as your comprehensive discovery questionnaire.',
      link: '/strategy-builder/discovery-questionnaire',
      icon: <FileText className="w-6 h-6" style={{ color: '#00fff9' }} />,
      completionKey: 'strategyBuilder_discoveryCompleted',
    },
    {
      title: 'Set Your Goals',
      description: 'Define clear, measurable objectives for your marketing efforts with AI-powered suggestions.',
      link: '/strategy-builder/set-your-goals',
      icon: <Target className="w-6 h-6" style={{ color: '#00fff9' }} />,
      completionKey: 'strategyBuilder_goalsCompleted',
    },
    {
      title: 'Marketing Roadmap',
      description: 'Generate a strategic, phased marketing roadmap with actionable steps tailored to your business goals.',
      link: '/strategy-builder/marketing-roadmap',
      icon: <Route className="w-6 h-6" style={{ color: '#00fff9' }} />,
      completionKey: 'strategyBuilder_roadmapCompleted',
    },
    {
      title: 'CRM Best Practices',
      description: 'Learn how to effectively manage customer relationships with a comprehensive checklist and tips.',
      link: '/strategy-builder/crm-best-practices',
      icon: <CheckSquare className="w-6 h-6" style={{ color: '#00fff9' }} />,
      completionKey: 'strategyBuilder_crmCompleted',
    },
  ];

  return (
    <div className="container mx-auto py-8 px-4 space-y-12">
      <Card className="shadow-lg border-none bg-transparent">
        <CardHeader className="text-center">
          <Compass className="w-16 h-16 text-primary mx-auto mb-4" />
          <CardTitle className="text-3xl font-bold text-primary font-dmSans">Strategy Builder Hub</CardTitle>
          <CardDescription className="text-lg text-muted-foreground">
            Craft a winning marketing strategy with our guided tools. Complete all sections to unlock your success badge!
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProgressCard sections={strategySections} />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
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
                <Link href={section.link}>{section.title}</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
