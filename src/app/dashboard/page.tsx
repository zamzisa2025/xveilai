
'use client'; // Required for hooks like useRouter, useAuth

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import BusinessProfileForm from '@/components/dashboard/BusinessProfileForm';
// AnalyticsCard is no longer used here
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Compass, Loader2, Brain } from 'lucide-react'; // Removed unused analytics icons
import { generateNicheInsight, type GenerateNicheInsightOutput } from '@/ai/flows/generate-niche-insight';
import { generateAudienceInsights, type GenerateAudienceInsightsOutput, type GenerateAudienceInsightsInput } from '@/ai/flows/generate-audience-insights';
import AudienceInsightsDisplay from '@/components/dashboard/AudienceInsightsDisplay';
import type { BusinessProfile } from '@/types';

// socialMetrics array is removed from here

export default function DashboardPage() {
  const { user, loading, businessProfile, fetchBusinessProfile } = useAuth(); // Using mock user from AuthContext workaround
  const router = useRouter(); 
  const [nicheInsight, setNicheInsight] = useState<GenerateNicheInsightOutput | null>(null);
  const [isInsightLoading, setIsInsightLoading] = useState(false);
  const [audienceInsights, setAudienceInsights] = useState<GenerateAudienceInsightsOutput | null>(null);
  const [isAudienceInsightsLoading, setIsAudienceInsightsLoading] = useState(false);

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
    
    // This now runs when businessProfile changes (e.g. after save or initial load)
    if (businessProfile !== undefined) { // businessProfile can be null if no profile exists, or an object if it does
        fetchNicheInsightForProfile(businessProfile);
        fetchAudienceInsightsForProfile(businessProfile);
    }
  }, [businessProfile]); // Re-run when the businessProfile object changes


  // This logic is for the temporary workaround, where loading is false and user is mockUser
  // If real auth were in place, the initial loading would be handled by AuthContext
  if (loading && !user) { 
    console.log(`[DashboardPage] Initial loading phase (AuthContext should handle this). Loading: ${loading}, User: ${user ? 'mockUser' : 'null'}`);
    // This return will likely not be hit with the workaround as loading starts false
    return <LoadingSpinner message="Loading Dashboard..." />;
  }
  
  // With the workaround, user should always be defined if loading is false.
  // This check can be simplified or removed if the workaround is stable.
  if (!user && !loading && typeof window !== 'undefined') {
    console.log("[DashboardPage] No user and not loading (AuthContext should have redirected). This indicates an issue with the auth workaround or state.");
    // Potentially redirect or show an error, but for workaround, this state should ideally not be reached.
    return <LoadingSpinner message="Initializing user session..." />;
  }
  
  console.log(`[DashboardPage] Proceeding to render dashboard content. User: mockUser, Profile Loaded: ${!!businessProfile}`);
  return (
    <div className="space-y-8">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-primary font-dmSans">Business Profile</CardTitle>
          <CardDescription>Keep your business information up-to-date for tailored AI suggestions.</CardDescription>
        </CardHeader>
        <CardContent>
          <BusinessProfileForm initialProfile={businessProfile} />
        </CardContent>
      </Card>

      <Card className="shadow-lg">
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
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex items-center space-x-3">
            <Brain className="w-7 h-7 text-accent" />
            <CardTitle className="text-2xl font-bold text-primary font-dmSans">AI Audience Insights</CardTitle>
          </div>
          <CardDescription>Strategic recommendations for channels, content themes, and specific ideas.</CardDescription>
        </CardHeader>
        <CardContent>
          {isAudienceInsightsLoading && (
            <div className="flex items-center space-x-2 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Generating audience insights based on your profile...</span>
            </div>
          )}
          {!isAudienceInsightsLoading && audienceInsights && (
            <AudienceInsightsDisplay insights={audienceInsights} />
          )}
          {!isAudienceInsightsLoading && !audienceInsights && businessProfile && (businessProfile?.niche || businessProfile?.product || businessProfile?.targetAudience) && (
            <p className="text-muted-foreground">Could not load audience insights at this time. Please try saving your profile again.</p>
          )}
          {!isAudienceInsightsLoading && (!businessProfile || (!businessProfile.niche && !businessProfile.product && !businessProfile.targetAudience)) &&(
             <p className="text-muted-foreground">Please provide more details in your Business Profile (especially Niche, Product, or Target Audience) to generate Audience Insights.</p>
          )}
        </CardContent>
      </Card>

      {/* Analytics Overview Card has been moved to /analytics-dashboard */}
    </div>
  );
}
