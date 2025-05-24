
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
  const router = useRouter(); // Kept for potential future use or if real auth is restored
  const [nicheInsight, setNicheInsight] = useState<GenerateNicheInsightOutput | null>(null);
  const [isInsightLoading, setIsInsightLoading] = useState(false);

  // For MOCK user setup, AuthContext handles initial profile fetch.
  // This useEffect handles fetching niche insight once profile is available.
  useEffect(() => {
    const fetchInsight = async () => {
      if (businessProfile?.niche) {
        setIsInsightLoading(true);
        setNicheInsight(null); 
        try {
          console.log(`[DashboardPage_NicheInsight] Fetching niche insight for: ${businessProfile.niche}`);
          const insightResult = await generateNicheInsight({ businessNiche: businessProfile.niche });
          setNicheInsight(insightResult);
          console.log(`[DashboardPage_NicheInsight] Niche insight received: ${insightResult?.insight}`);
        } catch (error) {
          console.error("[DashboardPage_NicheInsight] Error fetching niche insight:", error);
          setNicheInsight(null); // Clear insight on error
        } finally {
          setIsInsightLoading(false);
        }
      } else if (businessProfile && !businessProfile.niche) {
        console.log(`[DashboardPage_NicheInsight] Niche is empty in profile. Not fetching insight. Profile:`, businessProfile);
        setNicheInsight(null); // Ensure no stale insight if niche is cleared
        setIsInsightLoading(false);
      }
    };

    if (user && businessProfile !== undefined) { // Fetch insight if user exists and profile has been determined (even if null)
      fetchInsight();
    }
  }, [user, businessProfile]); // Rerun if user or businessProfile object itself changes


  // With mock user, loading should quickly become false and user should be set.
  // The AuthContext itself shows a loading message if its internal 'loading' is true.
  if (loading && !user) { 
    console.log(`[DashboardPage] Still in initial loading phase (AuthContext should handle this). Loading: ${loading}, User: ${user ? user.uid : 'null'}`);
    return <LoadingSpinner message="Loading Dashboard..." />;
  }
  
  // If not loading and no user (should not happen with current MOCK setup after initial load),
  // AuthContext would handle redirection.
  if (!user && !loading) {
    console.log("[DashboardPage] No user and not loading (AuthContext should have redirected if this was real auth).");
    // For mock setup, this state implies an issue with mock user initialization in AuthContext
    return <LoadingSpinner message="Initializing user session..." />;
  }
  
  // If user exists, but businessProfile is still null (meaning it's being fetched by AuthContext)
  // It's better for AuthContext to show a global loader, or ensure profile is part of initial `loading` state resolution.
  // However, since `BusinessProfileForm` receives `businessProfile`, it will just show empty fields.
  // We can show a specific loader for the form if needed, or just let it initialize empty.
  if (user && businessProfile === null && loading) { // Check if loading is true from AuthContext
      return <LoadingSpinner message="Fetching your profile for the form..." />;
  }


  console.log(`[DashboardPage] Proceeding to render dashboard content. User: ${user?.uid}, Profile Loaded: ${!!businessProfile}`);
  return (
    <div className="space-y-8">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-primary font-dmSans">Business Profile</CardTitle>
          <CardDescription>Keep your business information up-to-date for tailored AI suggestions.</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Pass businessProfile directly. BusinessProfileForm handles defaultValues if it's null or incomplete */}
          <BusinessProfileForm initialProfile={businessProfile} />
        </CardContent>
      </Card>

      {/* AI Niche Navigator Card */}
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
