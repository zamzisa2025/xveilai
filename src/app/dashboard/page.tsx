'use client'; // Required for hooks like useRouter, useAuth

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import BusinessProfileForm from '@/components/dashboard/BusinessProfileForm';
import AnalyticsCard from '@/components/dashboard/AnalyticsCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, TrendingUp, Users, Smile, Trophy, Search } from 'lucide-react';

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

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user && !businessProfile) {
      // If user is loaded but profile isn't, try fetching it.
      // This handles cases where profile might not be loaded on initial AuthContext load.
      fetchBusinessProfile();
    }
  }, [user, loading, router, businessProfile, fetchBusinessProfile]);

  if (loading || !user) {
    // Show loading spinner while auth state is being determined or if no user
    return <LoadingSpinner message="Loading Dashboard..." />;
  }
  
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
