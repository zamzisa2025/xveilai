
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckSquare, ChevronLeft, ListChecks, Users, DatabaseZap, BarChartBig, Briefcase, MessageCircle, ShieldCheck, TrendingUp, UserCheck, Settings2, BookOpen } from 'lucide-react'; // Added more icons

interface ChecklistItemProps {
  text: string;
}

const ChecklistItem = ({ text }: ChecklistItemProps) => (
  <li className="flex items-start py-2">
    <CheckSquare className="w-5 h-5 text-primary mr-3 mt-1 shrink-0" />
    <span className="text-muted-foreground">{text}</span>
  </li>
);

interface ChecklistSectionProps {
  title: string;
  icon: React.ReactNode;
  items: string[];
}

const ChecklistSection = ({ title, icon, items }: ChecklistSectionProps) => (
  <div className="mb-6 last:mb-0">
    <div className="flex items-center mb-3">
      {icon}
      <h3 className="text-lg font-semibold text-primary ml-2">{title}</h3>
    </div>
    <ul className="list-none pl-0 space-y-1">
      {items.map((item, index) => (
        <ChecklistItem key={index} text={item} />
      ))}
    </ul>
  </div>
);


export default function CrmBestPracticesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // This uses the mock user setup from AuthContext for access
    if (!loading && !user && typeof window !== 'undefined') {
      // router.push('/login'); // Commented out to rely on AuthContext mock for access
    }
  }, [user, loading, router]);

  if (loading || (!user && typeof window !== 'undefined')) {
    return <LoadingSpinner message="Loading CRM Best Practices..." />;
  }

  const crmSections: ChecklistSectionProps[] = [
    {
      title: 'Strategy & Planning',
      icon: <Settings2 className="w-6 h-6 text-accent" />,
      items: [
        'Define clear CRM goals aligned with overall business objectives.',
        'Identify key CRM stakeholders and form a dedicated project team.',
        'Map out your current customer journey to identify CRM integration points.',
        'Choose a CRM system that fits your business size, needs, and budget.',
        'Develop a phased implementation plan with realistic timelines and milestones.',
        'Secure necessary budget and resources for CRM software, training, and maintenance.',
      ],
    },
    {
      title: 'Data Management & Quality',
      icon: <DatabaseZap className="w-6 h-6 text-accent" />,
      items: [
        'Establish clear data entry processes and standards for all users.',
        'Define mandatory and optional fields for contact, company, and deal records.',
        'Implement a regular schedule for data cleansing, de-duplication, and enrichment.',
        'Ensure robust data backup and recovery procedures are in place.',
        'Comply with all relevant data privacy regulations (e.g., GDPR, CCPA).',
        'Integrate data from other relevant business systems (e.g., website, email marketing, accounting).',
        'Develop a customer data segmentation strategy for targeted communications and analysis.',
      ],
    },
    {
      title: 'Sales Process Optimization',
      icon: <TrendingUp className="w-6 h-6 text-accent" />,
      items: [
        'Clearly define and standardize your sales pipeline stages within the CRM.',
        'Automate routine sales tasks like follow-up reminders, email sequences, and data entry where possible.',
        'Ensure all customer interactions (emails, calls, meetings, notes) are logged in the CRM.',
        'Implement lead scoring mechanisms to prioritize high-potential leads for sales focus.',
        'Utilize CRM data to generate accurate sales forecasts and performance reports.',
        'Provide mobile access to the CRM for sales representatives who are often on the go.',
        'Train sales teams on how to effectively use CRM features to manage leads and close deals.',
      ],
    },
    {
      title: 'Marketing Integration',
      icon: <Briefcase className="w-6 h-6 text-accent" />,
      items: [
        'Integrate your CRM with marketing automation platforms for seamless lead flow.',
        'Track marketing campaign performance and attribute ROI using CRM data.',
        'Leverage CRM data (segments, purchase history, interactions) to personalize marketing messages.',
        'Implement lead nurturing workflows triggered by CRM data and lead behavior.',
        'Capture leads from website forms, landing pages, and social media directly into the CRM.',
        'Use CRM insights to refine target audience definitions and marketing personas.',
      ],
    },
    {
      title: 'Customer Service Excellence',
      icon: <MessageCircle className="w-6 h-6 text-accent" />,
      items: [
        'Utilize the CRM to manage customer support tickets, inquiries, and service requests efficiently.',
        'Provide customer service agents with a 360-degree view of customer history and interactions.',
        'Track key customer service metrics (e.g., first response time, resolution time, customer satisfaction).',
        'Develop and maintain a comprehensive knowledge base, accessible via or integrated with the CRM.',
        'Personalize customer service interactions using information stored in the CRM.',
        'Gather customer feedback through the CRM and use it for service improvement.',
      ],
    },
    {
      title: 'Analytics & Reporting',
      icon: <BarChartBig className="w-6 h-6 text-accent" />,
      items: [
        'Define key CRM metrics and Key Performance Indicators (KPIs) that align with business goals.',
        'Create customized dashboards and reports tailored to different user roles and departments.',
        'Regularly analyze CRM data to identify trends, opportunities, and areas for improvement.',
        'Use CRM reports to measure sales performance, marketing effectiveness, and customer service quality.',
        'Share relevant CRM insights and reports with key stakeholders across the organization.',
      ],
    },
    {
      title: 'User Adoption & Training',
      icon: <UserCheck className="w-6 h-6 text-accent" />,
      items: [
        'Provide comprehensive and ongoing training for all CRM users.',
        'Develop clear documentation, user guides, and FAQs for the CRM system.',
        'Appoint CRM champions or super-users within teams to drive adoption and provide peer support.',
        'Actively solicit user feedback on the CRM and make iterative improvements based on their input.',
        'Clearly communicate the value and benefits of using the CRM to all employees.',
        'Monitor CRM usage rates and address any adoption challenges proactively.',
      ],
    },
  ];


  return (
    <div className="container mx-auto py-8 px-4 space-y-8">
      <Button variant="outline" onClick={() => router.push('/strategy-builder')} className="mb-6">
        <ChevronLeft className="w-4 h-4 mr-2" />
        Back to Strategy Builder
      </Button>

      <Card className="shadow-lg border-primary/20">
        <CardHeader>
          <div className="flex items-center space-x-3">
            <ListChecks className="w-8 h-8 text-primary" />
            <CardTitle className="text-2xl font-bold text-primary font-dmSans">CRM Best Practices Checklist</CardTitle>
          </div>
          <CardDescription className="text-md text-muted-foreground">
            A comprehensive guide to help you unlock the full potential of your Customer Relationship Management. Use this checklist to evaluate and enhance your CRM strategy.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {crmSections.map((section, index) => (
            <ChecklistSection
              key={index}
              title={section.title}
              icon={section.icon}
              items={section.items}
            />
          ))}
          <div className="mt-8 p-4 bg-secondary/30 rounded-lg text-center">
            <p className="text-sm text-muted-foreground">
              This is a visual checklist. For interactive tracking, consider using a dedicated task management tool or noting your progress separately.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
