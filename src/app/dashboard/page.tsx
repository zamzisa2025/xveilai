
'use client'; // Required for hooks like useRouter, useAuth

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import BusinessProfileForm from '@/components/dashboard/BusinessProfileForm';
import AnalyticsCard from '@/components/dashboard/AnalyticsCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, TrendingUp, Users, Smile, Trophy, Search, Compass, Loader2, Brain } from 'lucide-react';
import { generateNicheInsight, type GenerateNicheInsightOutput } from '@/ai/flows/generate-niche-insight';
import { generateAudienceInsights, type GenerateAudienceInsightsOutput, type GenerateAudienceInsightsInput } from '@/ai/flows/generate-audience-insights';
import AudienceInsightsDisplay from '@/components/dashboard/AudienceInsightsDisplay';
import type { BusinessProfile } from '@/types';


const socialMetrics = [
  { label: 'Follower Growth', value: '+12.5%', icon: <TrendingUp className="w-6 h-6 text-primary" /> },
  { label: 'Engagement Rate', value: '4.2%', icon: <Users className="w-6 h-6 text-primary" /> },
  { label: 'Top Hashtag', value: '#MarketMaestro', icon: <Search className="w-6 h-6 text-primary" /> },
  { label: 'Sentiment Score', value: 'Positive', icon: <Smile className="w-6 h-6 text-primary" /> },
  { label: 'Competitor Rank', value: '2nd', icon: <Trophy className="w-6 h-6 text-primary" /> },
  { label: 'Trending Topic', value: 'AI Marketing', icon: <BarChart3 className="w-6 h-6 text-primary" /> },
];

export default function DashboardPage() {
  const { user, loading, businessProfile, fetchBusinessProfile } = useAuth(); // Using mock user from AuthContext workaround
  const router = useRouter(); 
  const [nicheInsight, setNicheInsight] = useState<GenerateNicheInsightOutput | null>(null);
  const [isInsightLoading, setIsInsightLoading] = useState(false);
  const [audienceInsights, setAudienceInsights] = useState<GenerateAudienceInsightsOutput | null>(null);
  const [isAudienceInsightsLoading, setIsAudienceInsightsLoading] = useState(false);

  useEffect(() => {
    const fetchNicheInsightForProfile = async (profile: BusinessProfile | null) => {
      if (profile?.niche) {
        setIsInsightLoading(true);
        setNicheInsight(null); 
        try {
          console.log(`[DashboardPage_NicheInsight] Fetching niche insight for: ${profile.niche}`);
          const insightResult = await generateNicheInsight({ businessNiche: profile.niche });
          setNicheInsight(insightResult);
          console.log(`[DashboardPage_NicheInsight] Niche insight received: ${insightResult?.insight}`);
        } catch (error) {
          console.error("[DashboardPage_NicheInsight] Error fetching niche insight:", error);
          setNicheInsight(null);
        } finally {
          setIsInsightLoading(false);
        }
      } else if (profile && !profile.niche) {
        console.log(`[DashboardPage_NicheInsight] Niche is empty in profile. Not fetching insight.`);
        setNicheInsight(null);
        setIsInsightLoading(false);
      }
    };

    const fetchAudienceInsightsForProfile = async (profile: BusinessProfile | null) => {
      if (profile && (profile.niche || profile.product || profile.targetAudience)) {
        setIsAudienceInsightsLoading(true);
        setAudienceInsights(null);
        try {
          const input: GenerateAudienceInsightsInput = {
            businessNiche: profile.niche || '',
            businessProduct: profile.product || '',
            targetAudience: profile.targetAudience,
            audiencePainPoints: profile.audiencePainPoints,
            marketingGoals: profile.marketingGoals,
            brandVoice: profile.brandVoice,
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
      } else if (profile) {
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


  if (loading && !user) { 
    console.log(`[DashboardPage] Initial loading phase (AuthContext should handle this). Loading: ${loading}, User: ${user ? 'mockUser' : 'null'}`);
    return <LoadingSpinner message="Loading Dashboard..." />;
  }
  
  if (!user && !loading) {
    console.log("[DashboardPage] No user and not loading (AuthContext should have redirected).");
    return <LoadingSpinner message="Initializing user session..." />;
  }
  
  // Handled by the mock setup in AuthContext now
  // if (user && businessProfile === undefined && loading) { 
  //     return <LoadingSpinner message="Fetching your profile for the form..." />;
  // }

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
          {!isAudienceInsightsLoading && !audienceInsights && businessProfile && (profile?.niche || profile?.product || profile?.targetAudience) && (
            <p className="text-muted-foreground">Could not load audience insights at this time. Please try saving your profile again.</p>
          )}
          {!isAudienceInsightsLoading && (!businessProfile || (!businessProfile.niche && !businessProfile.product && !businessProfile.targetAudience)) &&(
             <p className="text-muted-foreground">Please provide more details in your Business Profile (especially Niche, Product, or Target Audience) to generate Audience Insights.</p>
          )}
        </CardContent>
      </Card>


      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-primary font-dmSans">Analytics Overview</CardTitle>
          <CardDescription>A quick look at your key social media metrics. (Demo data)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {socialMetrics.map((metric, i) => (
              <AnalyticsCard key={i} title={metric.label} value={metric.value} icon={metric.icon} />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
