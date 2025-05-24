
'use client'; // Required for hooks like useRouter, useAuth

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import BusinessProfileForm from '@/components/dashboard/BusinessProfileForm';
import AnalyticsCard from '@/components/dashboard/AnalyticsCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, TrendingUp, Users, Smile, Trophy, Search, Compass, Loader2 } from 'lucide-react';
import { generateNicheInsight, type GenerateNicheInsightOutput } from '@/ai/flows/generate-niche-insight';

const socialMetrics = [
  { label: 'Follower Growth', value: '+12.5%', icon: <TrendingUp className="w-6 h-6 text-primary" /> },
  { label: 'Engagement Rate', value: '4.2%', icon: <Users className="w-6 h-6 text-primary" /> },
  { label: 'Top Hashtag', value: '#MarketMaestro', icon: <Search className="w-6 h-6 text-primary" /> },
  { label: 'Sentiment Score', value: 'Positive', icon: <Smile className="w-6 h-6 text-primary" /> },
  { label: 'Competitor Rank', value: '2nd', icon: <Trophy className="w-6 h-6 text-primary" /> },
  { label: 'Trending Topic', value: 'AI Marketing', icon: <BarChart3 className="w-6 h-6 text-primary" /> },
];

export default function DashboardPage() {
  const { user, loading, businessProfile, fetchBusinessProfile } = useAuth();
  const router = useRouter();
  const [nicheInsight, setNicheInsight] = useState<GenerateNicheInsightOutput | null>(null);
  const [isInsightLoading, setIsInsightLoading] = useState(false);

  useEffect(() => {
    console.log(`[DashboardPage] useEffect triggered. Loading: ${loading}, User: ${user ? user.uid : 'null'}, BusinessProfile: ${businessProfile ? 'exists' : 'null'}`);

    if (!loading && !user) {
      console.log('[DashboardPage] Condition: !loading && !user is TRUE. Redirecting to /login.');
      router.push('/login');
    } else if (user && !businessProfile && !loading) {
      console.log('[DashboardPage] Condition: user && !businessProfile && !loading is TRUE. Fetching business profile.');
      fetchBusinessProfile();
    }
  }, [user, loading, router, businessProfile, fetchBusinessProfile]);

  useEffect(() => {
    const fetchInsight = async () => {
      if (businessProfile?.niche) {
        setIsInsightLoading(true);
        setNicheInsight(null); 
        try {
          console.log(`[DashboardPage] Fetching niche insight for: ${businessProfile.niche}`);
          const insightResult = await generateNicheInsight({ businessNiche: businessProfile.niche });
          setNicheInsight(insightResult);
          console.log(`[DashboardPage] Niche insight received: ${insightResult?.insight}`);
        } catch (error) {
          console.error("[DashboardPage] Error fetching niche insight:", error);
        } finally {
          setIsInsightLoading(false);
        }
      } else {
        console.log(`[DashboardPage] Not fetching niche insight. BusinessProfile niche: ${businessProfile?.niche}`);
      }
    };

    if (user && businessProfile) { // Only fetch insight if user and profile are loaded
      fetchInsight();
    }
  }, [user, businessProfile, businessProfile?.niche]);


  if (loading || (!user && loading)) { // Show loading spinner if auth is loading OR if auth is done but user is still null (e.g. initial load before redirect)
    console.log(`[DashboardPage] Rendering LoadingSpinner. Loading: ${loading}, User: ${user ? user.uid : 'null'}`);
    return <LoadingSpinner message="Loading Dashboard..." />;
  }
  
  // If loading is false, and user is still null here, the useEffect will have redirected.
  // If user is present, render the dashboard.
  if (!user && !loading) {
    // This case should ideally be handled by the redirect in useEffect,
    // but as a fallback, prevent rendering dashboard content.
    console.log("[DashboardPage] Rendering null because !user && !loading (should have been redirected).");
    return null; 
  }

  console.log(`[DashboardPage] Proceeding to render dashboard content. User: ${user?.uid}`);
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

      {businessProfile?.niche && (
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
                <span>Generating insight for &quot;{businessProfile.niche}&quot;...</span>
              </div>
            )}
            {!isInsightLoading && nicheInsight?.insight && (
              <p className="text-foreground">{nicheInsight.insight}</p>
            )}
            {!isInsightLoading && !nicheInsight?.insight && !businessProfile?.niche && ( // This case might be redundant if niche is required for card to show
              <p className="text-muted-foreground">Please complete your business profile niche to see insights.</p>
            )}
             {!isInsightLoading && !nicheInsight?.insight && businessProfile?.niche && (
              <p className="text-muted-foreground">Could not load insight at this time. Try again later.</p>
            )}
          </CardContent>
        </Card>
      )}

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
