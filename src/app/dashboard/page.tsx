
'use client'; // Required for hooks like useRouter, useAuth

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import BusinessProfileForm from '@/components/dashboard/BusinessProfileForm';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Compass, Loader2, Brain, Zap, ShieldAlert, PlusSquare } from 'lucide-react'; 
import { generateNicheInsight, type GenerateNicheInsightOutput } from '@/ai/flows/generate-niche-insight';
import { generateAudienceInsights, type GenerateAudienceInsightsOutput, type GenerateAudienceInsightsInput } from '@/ai/flows/generate-audience-insights';
import AudienceInsightsDisplay from '@/components/dashboard/AudienceInsightsDisplay';
import type { BusinessProfile } from '@/types';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { generateAlerts, type GenerateAlertsInput, type GenerateAlertsOutput } from '@/ai/flows/generate-alerts';
import OnboardingChecklist from '@/components/dashboard/OnboardingChecklist';


export default function DashboardPage() {
  const { user, loading, businessProfile, fetchBusinessProfile } = useAuth(); 
  const router = useRouter(); 
  const [nicheInsight, setNicheInsight] = useState<GenerateNicheInsightOutput | null>(null);
  const [isInsightLoading, setIsInsightLoading] = useState(false);
  const [audienceInsights, setAudienceInsights] = useState<GenerateAudienceInsightsOutput | null>(null);
  const [isAudienceInsightsLoading, setIsAudienceInsightsLoading] = useState(false);
  const [alerts, setAlerts] = useState<GenerateAlertsOutput | null>(null);
  const [isAlertsLoading, setIsAlertsLoading] = useState(false);

  useEffect(() => {
    const fetchNicheInsightForProfile = async (profileData: BusinessProfile | null) => {
      if (profileData?.niche) {
        setIsInsightLoading(true);
        setNicheInsight(null); 
        try {
          console.log(`[DashboardPage_NicheInsight] Fetching niche insight for: ${profileData.niche}`);
          const insightResult = await generateNicheInsight({ businessNiche: profileData.niche });
          setNicheInsight(insightResult);
          console.log(`[DashboardPage_NicheInsight] Niche insight received: ${insightResult?.insight}`);
        } catch (error) {
          console.error("[DashboardPage_NicheInsight] Error fetching niche insight:", error);
          setNicheInsight(null);
        } finally {
          setIsInsightLoading(false);
        }
      } else if (profileData && !profileData.niche) {
        console.log(`[DashboardPage_NicheInsight] Niche is empty in profile. Not fetching insight.`);
        setNicheInsight(null);
        setIsInsightLoading(false);
      }
    };

    const fetchAudienceInsightsForProfile = async (profileData: BusinessProfile | null) => {
      if (profileData && (profileData.niche || profileData.product || profileData.targetAudience)) {
        setIsAudienceInsightsLoading(true);
        setAudienceInsights(null);
        try {
          const input: GenerateAudienceInsightsInput = {
            businessNiche: profileData.niche || '',
            businessProduct: profileData.product || '',
            targetAudience: profileData.targetAudience,
            audiencePainPoints: profileData.audiencePainPoints,
            marketingGoals: profileData.marketingGoals,
            brandVoice: profileData.brandVoice,
          };
          console.log(`[DashboardPage_AudienceInsights] Fetching audience insights with input:`, input);
          const insightsResult = await generateAudienceInsights(input);
          setAudienceInsights(insightsResult);
          console.log(`[DashboardPage_AudienceInsights] Audience insights received.`);
        } catch (error) {
          console.error("[DashboardPage_AudienceInsights] Error fetching audience insights:", error);
          setAudienceInsights(null);
        } finally {
          setIsAudienceInsightsLoading(false);
        }
      } else if (profileData) {
        console.log(`[DashboardPage_AudienceInsights] Not enough info (niche, product, or target audience) in profile for audience insights.`);
        setAudienceInsights(null);
        setIsAudienceInsightsLoading(false);
      }
    };
    
    const fetchAlertsForProfile = async (profileData: BusinessProfile | null) => {
        if (profileData && profileData.marketingGoals && profileData.niche) {
            setIsAlertsLoading(true);
            setAlerts(null);
            try {
                const input: GenerateAlertsInput = {
                    businessNiche: profileData.niche,
                    marketingGoals: profileData.marketingGoals,
                    competitors: profileData.competitors,
                };
                console.log(`[DashboardPage_Alerts] Fetching alerts with input:`, input);
                const alertsResult = await generateAlerts(input);
                setAlerts(alertsResult);
                console.log(`[DashboardPage_Alerts] Alerts received.`);
            } catch (error) {
                console.error("[DashboardPage_Alerts] Error fetching alerts:", error);
                setAlerts(null);
            } finally {
                setIsAlertsLoading(false);
            }
        } else if (profileData) {
            console.log(`[DashboardPage_Alerts] Not enough info (marketing goals, niche) in profile for alerts.`);
            setAlerts(null);
            setIsAlertsLoading(false);
        }
    };

    // This now runs when businessProfile changes (e.g. after save or initial load)
    if (businessProfile !== undefined) { 
        fetchNicheInsightForProfile(businessProfile);
        fetchAudienceInsightsForProfile(businessProfile);
        fetchAlertsForProfile(businessProfile);
    }
  }, [businessProfile]); 


  if (loading && !user) { 
    console.log(`[DashboardPage] Initial loading phase. Loading: ${loading}, User: ${user ? 'mockUser' : 'null'}`);
    return <LoadingSpinner message="Loading Dashboard..." />;
  }
  
  if (!user && !loading && typeof window !== 'undefined') {
    console.log("[DashboardPage] No user and not loading. This indicates an issue with the auth workaround or state.");
    return <LoadingSpinner message="Initializing user session..." />;
  }
  
  console.log(`[DashboardPage] Proceeding to render dashboard content. User: ${user?.uid}, Profile Loaded: ${!!businessProfile}`);
  return (
    <div className="space-y-8">
      
      <OnboardingChecklist businessProfile={businessProfile} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-bold text-primary font-dmSans">Business Profile</CardTitle>
                    <CardDescription>Keep your business information up-to-date for tailored AI suggestions.</CardDescription>
                </CardHeader>
                <CardContent>
                    <BusinessProfileForm initialProfile={businessProfile} />
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-1 space-y-8">
            <Card className="h-full">
                <CardHeader>
                    <div className="flex items-center space-x-3">
                        <PlusSquare className="w-7 h-7 text-accent" />
                        <CardTitle className="text-2xl font-bold text-primary font-dmSans">Create Post</CardTitle>
                    </div>
                    <CardDescription>Design and publish content to your social media platforms.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center text-center h-full">
                    <p className="text-muted-foreground mb-4">Start creating your next piece of marketing content.</p>
                    <Button asChild className="w-full">
                        <Link href="/create/design">Create New Post</Link>
                    </Button>
                </CardContent>
            </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center space-x-3">
            <Compass className="w-7 h-7 text-accent" />
            <CardTitle className="text-2xl font-bold text-primary font-dmSans">AI Niche Navigator</CardTitle>
          </div>
          <CardDescription>Quick insights from our AI on current trends or opportunities in your niche.</CardDescription>
        </CardHeader>
        <CardContent>
          {isInsightLoading && (
            <div className="flex items-center space-x-2 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Generating insight for &quot;{businessProfile?.niche || 'your niche'}&quot;...</span>
            </div>
          )}
          {!isInsightLoading && nicheInsight?.insight && (
            <p className="text-foreground">{nicheInsight.insight}</p>
          )}
          {!isInsightLoading && !nicheInsight?.insight && businessProfile?.niche && (
            <p className="text-muted-foreground">Could not load insight at this time. Try again later or check your niche input.</p>
          )}
          {!isInsightLoading && !businessProfile?.niche && (
             <p className="text-muted-foreground">Please complete your business profile niche above to see insights.</p>
          )}
        </CardContent>
      </Card>

      {/* AI Audience Insights Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-3">
            <Brain className="w-7 h-7 text-accent" />
            <CardTitle className="text-2xl font-bold text-primary font-dmSans">AI Audience Insights</CardTitle>
          </div>
          <CardDescription>Strategic recommendations for channels, content themes, and specific ideas.</CardDescription>
        </CardHeader>
        <CardContent>
          {isAudienceInsightsLoading && (
            <div className="flex items-center space-x-2 text-muted-foreground p-4">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Generating audience insights based on your profile...</span>
            </div>
          )}
          {!isAudienceInsightsLoading && audienceInsights && (
            <AudienceInsightsDisplay insights={audienceInsights} />
          )}
          {!isAudienceInsightsLoading && !audienceInsights && businessProfile && (businessProfile?.niche || businessProfile?.product || businessProfile?.targetAudience) && (
            <p className="text-muted-foreground p-4">Could not load audience insights at this time. Please try saving your profile again.</p>
          )}
          {!isAudienceInsightsLoading && (!businessProfile || (!businessProfile.niche && !businessProfile.product && !businessProfile.targetAudience)) &&(
             <p className="text-muted-foreground p-4">Please provide more details in your Business Profile (especially Niche, Product, or Target Audience) to generate Audience Insights.</p>
          )}
        </CardContent>
      </Card>

      {/* Proactive Insights & Alerts Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-3">
            <ShieldAlert className="w-7 h-7 text-accent" />
            <CardTitle className="text-2xl font-bold text-primary font-dmSans">Proactive Insights & Alerts</CardTitle>
          </div>
          <CardDescription>
            Stay ahead with AI-powered alerts and actionable recommendations based on your profile and market data.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isAlertsLoading && (
            <div className="flex items-center space-x-2 text-muted-foreground p-4">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Scanning for new insights and alerts...</span>
            </div>
          )}
          {!isAlertsLoading && alerts && alerts.alerts.length > 0 && (
            <div className="space-y-3">
              {alerts.alerts.map((alert, index) => (
                <div key={index} className="p-3 shadow-sm rounded-md">
                  <h4 className="font-semibold text-foreground text-sm mb-1">{alert.title}</h4>
                  <p className="text-xs text-muted-foreground">{alert.description}</p>
                  {alert.suggestedAction && (
                    <Link href={alert.suggestedAction.link} passHref>
                      <Button variant="link" size="sm" className="text-accent p-0 ml-0 h-auto text-xs">
                        {alert.suggestedAction.text}
                      </Button>
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
           {!isAlertsLoading && (!alerts || alerts.alerts.length === 0) && (
            <div>
                 <p className="text-sm text-muted-foreground">
                    No new alerts right now. The AI continuously monitors for opportunities based on your profile. Fill out your profile more completely to get better alerts.
                </p>
                <div className="mt-4 space-y-3">
                    <div className="p-3 shadow-sm rounded-md">
                        <h4 className="font-semibold text-foreground text-sm mb-1">Example Alert: New Competitor Activity</h4>
                        <p className="text-xs text-muted-foreground">
                        A new brand "EcoCrafters" has launched with a similar product line. Initial sentiment appears positive.
                        </p>
                    </div>
                </div>
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-4">
            Customize how you receive these alerts (in-app, email) in your 
            <Link href="/settings" passHref>
              <Button variant="link" size="sm" className="text-accent p-0 ml-1 h-auto">Notification Settings</Button>
            </Link>.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
