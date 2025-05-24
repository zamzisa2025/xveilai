
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import AnalyticsCard from '@/components/dashboard/AnalyticsCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart3, TrendingUp, Users, Smile, Trophy, Search, Link2, Facebook, Instagram, Twitter } from 'lucide-react';

// Demo data for Analytics Overview - moved here
const socialMetrics = [
  { label: 'Follower Growth', value: '+12.5%', icon: <TrendingUp className="w-6 h-6 text-primary" /> },
  { label: 'Engagement Rate', value: '4.2%', icon: <Users className="w-6 h-6 text-primary" /> },
  { label: 'Top Hashtag', value: '#MarketMaestro', icon: <Search className="w-6 h-6 text-primary" /> },
  { label: 'Sentiment Score', value: 'Positive', icon: <Smile className="w-6 h-6 text-primary" /> },
  { label: 'Competitor Rank', value: '2nd', icon: <Trophy className="w-6 h-6 text-primary" /> },
  { label: 'Trending Topic', value: 'AI Marketing', icon: <BarChart3 className="w-6 h-6 text-primary" /> },
];

export default function AnalyticsDashboardPage() {
  const { user, loading } = useAuth(); // Using mock user from AuthContext workaround
  const router = useRouter();

  useEffect(() => {
    // This logic is handled by AuthContext now with the workaround,
    // but good to keep for when real auth is restored
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || (!user && typeof window !== 'undefined')) { // Check for user also on client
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
            <Button variant="outline" className="w-full justify-start text-lg py-6 hover:bg-blue-500/10 border-blue-500 text-blue-600">
              <Facebook className="w-6 h-6 mr-3" /> Connect Facebook
            </Button>
            <Button variant="outline" className="w-full justify-start text-lg py-6 hover:bg-pink-500/10 border-pink-500 text-pink-600">
              <Instagram className="w-6 h-6 mr-3" /> Connect Instagram
            </Button>
            <Button variant="outline" className="w-full justify-start text-lg py-6 hover:bg-sky-500/10 border-sky-500 text-sky-600">
              <Twitter className="w-6 h-6 mr-3" /> Connect X (Twitter)
            </Button>
            {/* Add more platforms as needed */}
          </div>
          <p className="text-xs text-muted-foreground pt-2">
            Note: Clicking these buttons is for demonstration purposes. Actual social media connection (OAuth) is a complex feature to be implemented.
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
    </div>
  );
}
