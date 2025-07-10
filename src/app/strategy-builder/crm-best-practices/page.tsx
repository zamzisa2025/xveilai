
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ChevronLeft, ListChecks, Users, DatabaseZap, BarChartBig, Briefcase, MessageCircle, UserCheck, Settings2, TrendingUp, Loader2, Target, Heart, Bot, FileText, PiggyBank, Route as RouteIcon, Shield } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { CrmChecklistProgress } from '@/types';
import { getCrmChecklistProgress, saveCrmChecklistProgress } from '@/actions/crmProgress';
import { USE_REAL_AUTH } from '@/contexts/AuthContext';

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

const COMPLETION_KEY = 'strategyBuilder_crmCompleted';

const crmSectionsData: ChecklistSectionData[] = [
  {
    id: 'strategy',
    title: '1. Getting Started: The Plan',
    icon: <RouteIcon className="w-6 h-6 text-accent" />,
    items: [
      { id: 'strategy_define_goals', text: 'What do you want a CRM to do for you? (e.g., "get more organized," "follow up with leads faster")' },
      { id: 'strategy_identify_stakeholders', text: 'Who on your team will use the CRM? (e.g., just you, your sales person)' },
      { id: 'strategy_map_customer_journey', text: 'Draw the path a customer takes from discovering you to buying from you.' },
      { id: 'strategy_choose_crm_system', text: 'Researched which CRM might be right for you when you need one? (e.g., HubSpot, Zoho, or even a spreadsheet to start)' },
    ],
  },
  {
    id: 'data_management',
    title: '2. Keeping Your Data Clean',
    icon: <DatabaseZap className="w-6 h-6 text-accent" />,
    items: [
      { id: 'data_entry_processes', text: 'Decide on one consistent way to enter customer names and info.' },
      { id: 'data_define_fields', text: 'Figure out what key info you MUST have for every contact (e.g., email, phone number).' },
      { id: 'data_cleansing_schedule', text: 'Plan to clean up old or duplicate contacts once every few months.' },
      { id: 'data_privacy_compliance', text: 'Are you following privacy rules? (e.g., letting people unsubscribe from emails)' },
      { id: 'data_segmentation_strategy', text: 'Group your contacts into lists. (e.g., "New Leads," "Past Customers," "Newsletter Subscribers")' },
    ],
  },
  {
    id: 'sales_process',
    title: '3. Improving Your Sales Process',
    icon: <TrendingUp className="w-6 h-6 text-accent" />,
    items: [
      { id: 'sales_define_pipeline', text: 'Define your sales steps in the CRM. (e.g., "Contacted," "Meeting Booked," "Won")' },
      { id: 'sales_automate_tasks', text: 'Set up automatic reminders for you to follow up with potential customers.' },
      { id: 'sales_log_interactions', text: 'Log every email, call, and meeting with a contact so you don\'t forget.' },
      { id: 'sales_lead_scoring', text: 'Create a simple way to rank your best leads. (e.g., "Hot," "Warm," "Cold")' },
      { id: 'sales_team_training', text: 'Make sure everyone who uses the CRM knows how it works.' },
    ],
  },
  {
    id: 'marketing_integration',
    title: '4. Connecting Your Marketing',
    icon: <Bot className="w-6 h-6 text-accent" />,
    items: [
      { id: 'marketing_integrate_automation', text: 'Connect your email marketing tool (e.g., Mailchimp) to your CRM.' },
      { id: 'marketing_track_roi', text: 'Use the CRM to see which marketing efforts are bringing in the most customers.' },
      { id: 'marketing_personalize_messages', text: 'Use customer info from your CRM to send more personal emails.' },
      { id: 'marketing_lead_nurturing', text: 'Set up a simple welcome email series for new contacts in your CRM.' },
      { id: 'marketing_capture_leads', text: 'Connect your website\'s contact form to automatically add leads to your CRM.' },
    ],
  },
  {
    id: 'customer_service',
    title: '5. Providing Great Customer Service',
    icon: <Heart className="w-6 h-6 text-accent" />,
    items: [
      { id: 'service_manage_tickets', text: 'Use the CRM to track and manage customer questions and problems.' },
      { id: 'service_360_view', text: 'Give your support team access to a contact\'s full history to provide better help.' },
      { id: 'service_track_metrics', text: 'Track how quickly you respond to and resolve customer issues.' },
      { id: 'service_knowledge_base', text: 'Create a simple FAQ document to answer common customer questions.' },
      { id: 'service_gather_feedback', text: 'Set up a way to ask for customer feedback after helping them.' },
    ],
  },
  {
    id: 'analytics_reporting',
    title: '6. Understanding Your Results',
    icon: <BarChartBig className="w-6 h-6 text-accent" />,
    items: [
      { id: 'analytics_define_kpis', text: 'Decide on the most important numbers to track. (e.g., "New Leads This Month")' },
      { id: 'analytics_create_dashboards', text: 'Create one main dashboard in your CRM showing your most important numbers.' },
      { id: 'analytics_analyze_data', text: 'Look at your CRM data monthly to spot patterns or trends.' },
      { id: 'analytics_share_insights', text: 'Share interesting findings with your team.' },
    ],
  },
  {
    id: 'user_adoption',
    title: '7. Getting Your Team Onboard',
    icon: <Users className="w-6 h-6 text-accent" />,
    items: [
      { id: 'adoption_provide_training', text: 'Provide initial training for everyone who will use the CRM.' },
      { id: 'adoption_develop_documentation', text: 'Write down a simple, one-page guide on how your team should use the CRM.' },
      { id: 'adoption_appoint_champions', text: 'Pick one person to be the "CRM expert" who can answer questions.' },
      { id: 'adoption_solicit_feedback', text: 'Ask your team what they like and dislike about the CRM, and make adjustments.' },
      { id: 'adoption_communicate_value', text: 'Regularly show your team how the CRM is helping save time or make more sales.' },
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

  const currentUserId = user?.uid; 

  useEffect(() => {
    if (!authLoading && !user && typeof window !== 'undefined') {
       // We don't want to redirect if using mock user.
       if (USE_REAL_AUTH) {
         router.push('/login');
       }
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (currentUserId) {
      setIsLoadingProgress(true);
      getCrmChecklistProgress(currentUserId)
        .then((progress) => {
          if (progress) {
            setCheckedItems(progress);
            // If any item is checked, ensure the module is marked as complete
            if (Object.values(progress).some(v => v)) {
                localStorage.setItem(COMPLETION_KEY, 'true');
            }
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

    // Mark as "complete" for the progress bar once the first item is checked
    if (newCheckedItems[itemId] && localStorage.getItem(COMPLETION_KEY) !== 'true') {
        localStorage.setItem(COMPLETION_KEY, 'true');
        // Manually dispatch a storage event to trigger the progress bar update in the same tab
        window.dispatchEvent(new Event('storage'));
    }

    if (currentUserId) {
      startTransition(async () => {
        const result = await saveCrmChecklistProgress(newCheckedItems, currentUserId);
        if (!result.success) {
          toast({
            title: 'Save Failed',
            description: result.message || 'Could not save your progress.',
            variant: 'destructive',
          });
        } else {
            toast({
                title: 'Progress Saved',
                description: 'Your checklist progress has been updated.',
                duration: 2000, 
            });
        }
      });
    }
  };

  if (authLoading || (!user && typeof window !== 'undefined' && USE_REAL_AUTH)) {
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
            A simple guide to get the most out of your Customer Relationship Management (CRM) system. Check off items as you go—your progress is saved automatically.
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
                    <Label htmlFor={item.id} className="text-muted-foreground cursor-pointer flex-1">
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
