'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import AnalyticsCard from '@/components/dashboard/AnalyticsCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart3, TrendingUp, Users, Smile, Trophy, Search, Link2, Facebook, Instagram, Twitter, Youtube, Linkedin, MessagesSquare, Ghost, AtSign, Music, Pin, Bot, Telescope, UserPlus, LineChart, FileText, Heart, Cloud } from 'lucide-react';
import SocialPlatformChart from '@/components/dashboard/SocialPlatformChart';
import EngagementRateChart from '@/components/dashboard/EngagementRateChart';
import type { ChartConfig } from '@/components/ui/chart';
import { facebookConfig, tiktokConfig } from '@/lib/firebase/config'; // Import Facebook & TikTok config
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';


// Demo data for Analytics Overview
const socialMetrics = [
  { label: 'Follower Growth', value: '+12.5%', icon: <TrendingUp className="w-6 h-6" style={{ color: 'hsl(var(--chart-1))' }} /> },
  { label: 'Engagement Rate', value: '4.2%', icon: <Heart className="w-6 h-6" style={{ color: 'hsl(var(--chart-2))' }} /> },
  { label: 'Top Hashtag', value: '#xveilAI', icon: <Search className="w-6 h-6" style={{ color: 'hsl(var(--chart-3))' }} /> },
  { label: 'Sentiment Score', value: 'Positive', icon: <Smile className="w-6 h-6" style={{ color: 'hsl(var(--chart-8))' }} /> },
  { label: 'Competitor Rank', value: '2nd', icon: <Trophy className="w-6 h-6" style={{ color: 'hsl(var(--chart-7))' }} /> },
  { label: 'Trending Topic', value: 'AI Marketing', icon: <BarChart3 className="w-6 h-6" style={{ color: 'hsl(var(--chart-5))' }} /> },
  { label: 'Competitor Analysis', value: 'Tracking 3 Competitors', icon: <Telescope className="w-6 h-6" style={{ color: 'hsl(var(--chart-4))' }} /> },
  { label: 'Lead Generation', value: '27 New Leads', icon: <UserPlus className="w-6 h-6" style={{ color: 'hsl(var(--chart-6))' }} /> },
  { label: 'Trend Prediction', value: 'Upward Trend Forecast', icon: <LineChart className="w-6 h-6" style={{ color: 'hsl(var(--primary))' }} /> },
  { label: 'Content Performance', value: 'Top Post: +25% Engagement', icon: <FileText className="w-6 h-6" style={{ color: 'hsl(var(--muted-foreground))' }} /> },
];

// Demo data for Follower Growth Bar Chart
const followerChartData = [
  { platform: 'Facebook', followers: 5200 },
  { platform: 'Instagram', followers: 7800 },
  { platform: 'TikTok', followers: 15500 },
  { platform: 'YouTube', followers: 6700 },
  { platform: 'Bluesky', followers: 2300 },
];

const followerChartConfig = {
  followers: {
    label: 'Followers',
  },
  facebook: {
    label: 'Facebook',
    color: 'hsl(var(--chart-3))',
  },
  instagram: {
    label: 'Instagram',
    color: 'hsl(var(--chart-2))',
  },
  tiktok: {
    label: 'TikTok',
    color: 'hsl(var(--chart-6))',
  },
  youtube: {
    label: 'YouTube',
    color: 'hsl(var(--chart-4))',
  },
  bluesky: {
    label: 'Bluesky',
    color: 'hsl(var(--chart-5))',
  },
} satisfies ChartConfig;

const socialPlatformChartData = followerChartData.map(item => ({
  ...item,
  fill: `var(--color-${item.platform.toLowerCase().replace(/[^a-z0-9]/gi, '')})`,
}));

// Demo data for Engagement Rate Line Chart
const engagementRateData = [
  { platform: 'Facebook', rate: 3.5 },
  { platform: 'Instagram', rate: 5.2 },
  { platform: 'TikTok', rate: 12.5 },
  { platform: 'YouTube', rate: 4.8 },
  { platform: 'Bluesky', rate: 2.1 },
];

const engagementRateChartConfig = {
  rate: {
    label: "Engagement Rate",
  },
  engagementRate: {
    label: "Engagement Rate",
    color: "hsl(var(--chart-8))",
  },
  facebook: { label: "Facebook" },
  instagram: { label: "Instagram" },
  tiktok: { label: "TikTok" },
  youtube: { label: "YouTube" },
  bluesky: { label: "Bluesky" },
} satisfies ChartConfig;

const handleFacebookConnect = () => {
  const appId = facebookConfig.appId; // Use imported config
  if (!appId || appId === "YOUR_FACEBOOK_APP_ID_HERE") {
    alert("Facebook App ID is not configured. Please check the .env.local file or contact support.");
    // In a real app, you might show a nicer modal or toast here
    return;
  }

  // Ensure this matches what you configure in your Facebook App settings
  const redirectUri = `${window.location.origin}/auth/facebook/callback`;
  // 'state' should be a unique, unguessable string stored in session/localStorage and verified on callback
  const state = 'facebook_oauth_state_placeholder'; // For demo; replace with dynamic state generation
  // Define the permissions your app needs. Adjust as necessary.
  const scope = 'public_profile,email,pages_show_list,pages_read_engagement,read_insights';

  const oauthUrl = `https://www.facebook.com/v19.0/dialog/oauth?client_id=${appId}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}&scope=${encodeURIComponent(scope)}&response_type=code`;

  console.log('[Facebook Connect] Redirecting to:', oauthUrl);
  window.location.href = oauthUrl;
};

const handleTikTokConnect = () => {
  const clientKey = tiktokConfig.clientKey;
  if (!clientKey || clientKey === "awtler5o4znkdjkk") {
    alert("TikTok Client Key is not configured. Please add NEXT_PUBLIC_TIKTOK_CLIENT_KEY to your environment variables or contact support.");
    return;
  }

  // This must match one of the URIs you set in your TikTok Dev App settings
  const redirectUri = `https://xveilai.com/api/auth/callback/tiktok`;
  
  // 'state' should be a unique, unguessable string stored in session/localStorage and verified on callback
  const csrfState = Math.random().toString(36).substring(2);
  // You would typically save this `csrfState` in the user's session or localStorage to verify it later.
  
  // Scopes determine what information you can access.
  // 'user.info.basic' is a common one to start with.
  const scope = 'user.info.basic,user.insights';

  const oauthUrl = `https://www.tiktok.com/v2/auth/authorize?client_key=${clientKey}&scope=${encodeURIComponent(scope)}&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&state=${csrfState}`;
  
  console.log('[TikTok Connect] Opening in new tab:', oauthUrl);
  window.open(oauthUrl, '_blank');
};


export default function AnalyticsDashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  useEffect(() => {
    const tiktokStatus = searchParams.get('tiktok_status');
    if (tiktokStatus) {
      const displayName = searchParams.get('display_name');
      if (tiktokStatus === 'success' && displayName) {
        toast({
          title: "TikTok Connected!",
          description: `Successfully connected to TikTok as ${displayName}.`,
        });
      } else if (tiktokStatus === 'error') {
          const errorMessage = searchParams.get('error_message');
          toast({
            title: "TikTok Connection Failed",
            description: errorMessage || "An unknown error occurred.",
            variant: "destructive",
          });
      }
      // Clean up URL
      router.replace('/analytics-dashboard', { scroll: false });
    }
  }, [searchParams, router, toast]);

  useEffect(() => {
    if (!loading && !user && typeof window !== 'undefined') {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || (!user && typeof window !== 'undefined')) {
    return <LoadingSpinner message="Loading Analytics Dashboard..." />;
  }

  return (
    <div className="space-y-8">
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex items-center space-x-3">
            <Link2 className="w-7 h-7 text-accent" />
            <CardTitle className="text-2xl font-bold text-primary font-dmSans">Connect Your Social Media</CardTitle>
          </div>
          <CardDescription>Link your accounts to pull in real-time analytics and insights.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            Connect your social media platforms to unlock personalized analytics, track your performance,
            and get insights into your audience engagement.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Button variant="outline" className="w-full justify-start text-lg py-6 hover:bg-blue-500/10 border-blue-500 text-blue-600" onClick={handleFacebookConnect}>
              <Facebook className="w-6 h-6 mr-3" /> Connect Facebook
            </Button>
            <Button variant="outline" className="w-full justify-start text-lg py-6 hover:bg-pink-500/10 border-pink-500 text-pink-600">
              <Instagram className="w-6 h-6 mr-3" /> Connect Instagram
            </Button>
             <Button variant="outline" className="w-full justify-start text-lg py-6 hover:bg-black/10 border-black text-black" onClick={handleTikTokConnect}>
              <Image src="https://firebasestorage.googleapis.com/v0/b/zamzi-connect.firebasestorage.app/o/tiktoknobg.png?alt=media&token=6626f07c-4881-49d0-bb42-709d76b151e4" alt="TikTok Logo" width={24} height={24} className="w-6 h-6 mr-3" /> Connect TikTok
            </Button>
            <Button variant="outline" className="w-full justify-start text-lg py-6 hover:bg-red-600/10 border-red-600 text-red-700">
              <Youtube className="w-6 h-6 mr-3" /> Connect YouTube
            </Button>
            <Button variant="outline" className="w-full justify-start text-lg py-6 hover:bg-sky-400/10 border-sky-400 text-sky-500">
              <Cloud className="w-6 h-6 mr-3" /> Connect Bluesky
            </Button>
          </div>
          <p className="text-xs text-muted-foreground pt-2">
            Note: Clicking these buttons is for demonstration purposes. Actual social media connection (OAuth) is a complex feature. Facebook & TikTok connection will redirect if configured.
          </p>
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

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-primary font-dmSans">Engagement Rate by Platform</CardTitle>
          <CardDescription>A visual breakdown of your engagement rates across key social media platforms. (Demo data)</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <EngagementRateChart data={engagementRateData} chartConfig={engagementRateChartConfig} />
        </CardContent>
      </Card>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-primary font-dmSans">Follower Growth by Platform</CardTitle>
          <CardDescription>A visual breakdown of your follower counts across key social media platforms. (Demo data)</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <SocialPlatformChart data={socialPlatformChartData} chartConfig={followerChartConfig} />
        </CardContent>
      </Card>

    </div>
  );
}
