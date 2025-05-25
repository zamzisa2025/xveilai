
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ChevronLeft, ListChecks, Users, DatabaseZap, BarChartBig, Briefcase, MessageCircle, UserCheck, Settings2, TrendingUp, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { CrmChecklistProgress } from '@/types';
import { getCrmChecklistProgress, saveCrmChecklistProgress } from '@/actions/crmProgress';

interface ChecklistItem {
  id: string;
  text: string;
}

interface ChecklistSectionData {
  id: string;
  title: string;
  icon: React.ReactNode;
  items: ChecklistItem[];
}

const crmSectionsData: ChecklistSectionData[] = [
  {
    id: 'strategy',
    title: 'Strategy & Planning',
    icon: <Settings2 className="w-6 h-6 text-accent" />,
    items: [
      { id: 'strategy_define_goals', text: 'Define clear CRM goals aligned with overall business objectives.' },
      { id: 'strategy_identify_stakeholders', text: 'Identify key CRM stakeholders and form a dedicated project team.' },
      { id: 'strategy_map_customer_journey', text: 'Map out your current customer journey to identify CRM integration points.' },
      { id: 'strategy_choose_crm_system', text: 'Choose a CRM system that fits your business size, needs, and budget.' },
      { id: 'strategy_develop_implementation_plan', text: 'Develop a phased implementation plan with realistic timelines and milestones.' },
      { id: 'strategy_secure_budget', text: 'Secure necessary budget and resources for CRM software, training, and maintenance.' },
    ],
  },
  {
    id: 'data_management',
    title: 'Data Management & Quality',
    icon: <DatabaseZap className="w-6 h-6 text-accent" />,
    items: [
      { id: 'data_entry_processes', text: 'Establish clear data entry processes and standards for all users.' },
      { id: 'data_define_fields', text: 'Define mandatory and optional fields for contact, company, and deal records.' },
      { id: 'data_cleansing_schedule', text: 'Implement a regular schedule for data cleansing, de-duplication, and enrichment.' },
      { id: 'data_backup_recovery', text: 'Ensure robust data backup and recovery procedures are in place.' },
      { id: 'data_privacy_compliance', text: 'Comply with all relevant data privacy regulations (e.g., GDPR, CCPA).' },
      { id: 'data_integrate_systems', text: 'Integrate data from other relevant business systems (e.g., website, email marketing, accounting).' },
      { id: 'data_segmentation_strategy', text: 'Develop a customer data segmentation strategy for targeted communications and analysis.' },
    ],
  },
  {
    id: 'sales_process',
    title: 'Sales Process Optimization',
    icon: <TrendingUp className="w-6 h-6 text-accent" />,
    items: [
      { id: 'sales_define_pipeline', text: 'Clearly define and standardize your sales pipeline stages within the CRM.' },
      { id: 'sales_automate_tasks', text: 'Automate routine sales tasks like follow-up reminders, email sequences, and data entry where possible.' },
      { id: 'sales_log_interactions', text: 'Ensure all customer interactions (emails, calls, meetings, notes) are logged in the CRM.' },
      { id: 'sales_lead_scoring', text: 'Implement lead scoring mechanisms to prioritize high-potential leads for sales focus.' },
      { id: 'sales_generate_forecasts', text: 'Utilize CRM data to generate accurate sales forecasts and performance reports.' },
      { id: 'sales_mobile_access', text: 'Provide mobile access to the CRM for sales representatives who are often on the go.' },
      { id: 'sales_team_training', text: 'Train sales teams on how to effectively use CRM features to manage leads and close deals.' },
    ],
  },
  {
    id: 'marketing_integration',
    title: 'Marketing Integration',
    icon: <Briefcase className="w-6 h-6 text-accent" />,
    items: [
      { id: 'marketing_integrate_automation', text: 'Integrate your CRM with marketing automation platforms for seamless lead flow.' },
      { id: 'marketing_track_roi', text: 'Track marketing campaign performance and attribute ROI using CRM data.' },
      { id: 'marketing_personalize_messages', text: 'Leverage CRM data (segments, purchase history, interactions) to personalize marketing messages.' },
      { id: 'marketing_lead_nurturing', text: 'Implement lead nurturing workflows triggered by CRM data and lead behavior.' },
      { id: 'marketing_capture_leads', text: 'Capture leads from website forms, landing pages, and social media directly into the CRM.' },
      { id: 'marketing_refine_personas', text: 'Use CRM insights to refine target audience definitions and marketing personas.' },
    ],
  },
  {
    id: 'customer_service',
    title: 'Customer Service Excellence',
    icon: <MessageCircle className="w-6 h-6 text-accent" />,
    items: [
      { id: 'service_manage_tickets', text: 'Utilize the CRM to manage customer support tickets, inquiries, and service requests efficiently.' },
      { id: 'service_360_view', text: 'Provide customer service agents with a 360-degree view of customer history and interactions.' },
      { id: 'service_track_metrics', text: 'Track key customer service metrics (e.g., first response time, resolution time, customer satisfaction).' },
      { id: 'service_knowledge_base', text: 'Develop and maintain a comprehensive knowledge base, accessible via or integrated with the CRM.' },
      { id: 'service_personalize_interactions', text: 'Personalize customer service interactions using information stored in the CRM.' },
      { id: 'service_gather_feedback', text: 'Gather customer feedback through the CRM and use it for service improvement.' },
    ],
  },
  {
    id: 'analytics_reporting',
    title: 'Analytics & Reporting',
    icon: <BarChartBig className="w-6 h-6 text-accent" />,
    items: [
      { id: 'analytics_define_kpis', text: 'Define key CRM metrics and Key Performance Indicators (KPIs) that align with business goals.' },
      { id: 'analytics_create_dashboards', text: 'Create customized dashboards and reports tailored to different user roles and departments.' },
      { id: 'analytics_analyze_data', text: 'Regularly analyze CRM data to identify trends, opportunities, and areas for improvement.' },
      { id: 'analytics_measure_performance', text: 'Use CRM reports to measure sales performance, marketing effectiveness, and customer service quality.' },
      { id: 'analytics_share_insights', text: 'Share relevant CRM insights and reports with key stakeholders across the organization.' },
    ],
  },
  {
    id: 'user_adoption',
    title: 'User Adoption & Training',
    icon: <UserCheck className="w-6 h-6 text-accent" />,
    items: [
      { id: 'adoption_provide_training', text: 'Provide comprehensive and ongoing training for all CRM users.' },
      { id: 'adoption_develop_documentation', text: 'Develop clear documentation, user guides, and FAQs for the CRM system.' },
      { id: 'adoption_appoint_champions', text: 'Appoint CRM champions or super-users within teams to drive adoption and provide peer support.' },
      { id: 'adoption_solicit_feedback', text: 'Actively solicit user feedback on the CRM and make iterative improvements based on their input.' },
      { id: 'adoption_communicate_value', text: 'Clearly communicate the value and benefits of using the CRM to all employees.' },
      { id: 'adoption_monitor_usage', text: 'Monitor CRM usage rates and address any adoption challenges proactively.' },
    ],
  },
];

export default function CrmBestPracticesPage() {
  const { user, loading: authLoading } = useAuth(); // Using MOCK_USER_ID via AuthContext
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [isLoadingProgress, setIsLoadingProgress] = useState(true);
  const [checkedItems, setCheckedItems] = useState<CrmChecklistProgress>({});

  const currentUserId = user?.uid; // This will be the MOCK_USER_ID_FOR_APP_ACCESS

  useEffect(() => {
    // This logic is for the temporary workaround.
    // If real auth were in place, AuthContext would handle redirection.
    if (!authLoading && !user && typeof window !== 'undefined') {
      // For the mock setup, we might not want to redirect if user is "mock user"
      // router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (currentUserId) {
      setIsLoadingProgress(true);
      getCrmChecklistProgress(currentUserId)
        .then((progress) => {
          if (progress) {
            setCheckedItems(progress);
          }
        })
        .catch((error) => {
          console.error("Error fetching CRM progress:", error);
          toast({
            title: 'Error Loading Progress',
            description: 'Could not load your saved checklist progress.',
            variant: 'destructive',
          });
        })
        .finally(() => {
          setIsLoadingProgress(false);
        });
    } else {
        setIsLoadingProgress(false); // No user, no progress to load
    }
  }, [currentUserId, toast]);

  const handleToggleItem = (itemId: string) => {
    const newCheckedItems = {
      ...checkedItems,
      [itemId]: !checkedItems[itemId],
    };
    setCheckedItems(newCheckedItems);

    if (currentUserId) {
      startTransition(async () => {
        const result = await saveCrmChecklistProgress(newCheckedItems, currentUserId);
        if (!result.success) {
          toast({
            title: 'Save Failed',
            description: result.message || 'Could not save your progress.',
            variant: 'destructive',
          });
          // Optionally revert state if save fails, or implement retry
        } else {
            toast({
                title: 'Progress Saved',
                description: 'Your checklist progress has been saved.',
                duration: 2000, // Shorter duration for quick feedback
            });
        }
      });
    }
  };

  if (authLoading || (!user && typeof window !== 'undefined')) {
    return <LoadingSpinner message="Loading CRM Best Practices..." />;
  }
  if (isLoadingProgress) {
    return <LoadingSpinner message="Loading your checklist progress..." />;
  }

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
            A comprehensive guide to unlock the full potential of your Customer Relationship Management. Check off items as you review or implement them. Your progress is saved automatically.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {crmSectionsData.map((section) => (
            <div key={section.id} className="mb-6 last:mb-0">
              <div className="flex items-center mb-3">
                {section.icon}
                <h3 className="text-lg font-semibold text-primary ml-2">{section.title}</h3>
              </div>
              <ul className="list-none pl-0 space-y-2">
                {section.items.map((item) => (
                  <li key={item.id} className="flex items-center py-1">
                    <Checkbox
                      id={item.id}
                      checked={!!checkedItems[item.id]}
                      onCheckedChange={() => handleToggleItem(item.id)}
                      disabled={isPending || !currentUserId}
                      className="mr-3"
                    />
                    <Label htmlFor={item.id} className="text-muted-foreground cursor-pointer">
                      {item.text}
                    </Label>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {isPending && (
            <div className="flex items-center text-sm text-muted-foreground mt-4">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving progress...
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
