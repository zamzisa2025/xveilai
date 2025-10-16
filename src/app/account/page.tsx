'use client';

import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { UserCheck, MailCheck, ShieldCheck, XCircle } from 'lucide-react';

export default function AccountPage() {
  const { user, businessProfile, loading, isAdmin } = useAuth();

  if (loading) {
    return <LoadingSpinner message="Loading account details..." />;
  }

  if (!user) {
    return <p>Please log in to view your account details.</p>;
  }

  const getMembershipTier = () => {
    if (isAdmin) return 'Admin';
    if (businessProfile?.isPaidMember) return 'Paid Member';
    return 'Free Member';
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <Card className="max-w-2xl mx-auto shadow-lg">
        <CardHeader>
          <div className="flex items-center space-x-3">
            <UserCheck className="w-8 h-8 text-primary" />
            <CardTitle className="text-2xl font-bold text-primary font-dmSans">My Account</CardTitle>
          </div>
          <CardDescription className="text-md text-muted-foreground pl-12">
            Here are your account details and membership status.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col space-y-2">
            <label className="font-semibold">Email Address</label>
            <p className="text-muted-foreground">{user.email}</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex flex-col space-y-2">
              <label className="font-semibold">Email Verification</label>
              <Badge variant={user.emailVerified ? 'default' : 'destructive'}>
                {user.emailVerified ? <MailCheck className="w-4 h-4 mr-2" /> : <XCircle className="w-4 h-4 mr-2" />}
                {user.emailVerified ? 'Verified' : 'Not Verified'}
              </Badge>
            </div>

            <div className="flex flex-col space-y-2">
              <label className="font-semibold">Membership Tier</label>
              <Badge variant="secondary">
                  <ShieldCheck className="w-4 h-4 mr-2" />
                  {getMembershipTier()}
              </Badge>
            </div>
          </div>

          {!user.emailVerified && (
            <div className="p-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700">
              <p>Your email is not verified. Please check your inbox for a verification link to secure your account and access all features.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
