
'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { BellRing, Mail, MessageSquare, AlertTriangle, Zap, BarChart2, Loader2 } from 'lucide-react';
import type { NotificationPreferencesData } from '@/types';
import { saveNotificationPreferences, getNotificationPreferences } from '@/actions/notificationPreferences';
import { useToast } from '@/hooks/use-toast';

const defaultPreferences: NotificationPreferencesData = {
  enableInAppNotifications: true,
  enableEmailSummaries: true,
  emailSummaryFrequency: 'weekly',
  alertForPerformanceDips: true,
  alertForNewCompetitors: false,
  alertForOpportunities: true,
};

export default function SettingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [isLoadingPrefs, setIsLoadingPrefs] = useState(true);

  const [prefs, setPrefs] = useState<NotificationPreferencesData>(defaultPreferences);

  const currentUserId = user?.uid; // This will be MOCK_USER_ID_FOR_APP_ACCESS

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (currentUserId) {
      setIsLoadingPrefs(true);
      getNotificationPreferences(currentUserId)
        .then((loadedPrefs) => {
          if (loadedPrefs) {
            setPrefs(loadedPrefs);
          } else {
            // If null is returned (error or no doc), set to defaults
            setPrefs(defaultPreferences); 
          }
        })
        .catch((error) => {
          console.error("Error fetching notification preferences:", error);
          toast({
            title: 'Error Loading Preferences',
            description: 'Could not load your saved settings. Defaults are applied.',
            variant: 'destructive',
          });
          setPrefs(defaultPreferences);
        })
        .finally(() => {
          setIsLoadingPrefs(false);
        });
    } else if (!authLoading) {
      // If no user and auth is not loading (e.g., initial state before mock user might be set)
      setIsLoadingPrefs(false);
    }
  }, [currentUserId, toast, authLoading]);

  const handlePreferenceChange = (updatedPrefs: NotificationPreferencesData) => {
    setPrefs(updatedPrefs);
    if (currentUserId) {
      startTransition(async () => {
        const result = await saveNotificationPreferences(updatedPrefs, currentUserId);
        if (!result.success) {
          toast({
            title: 'Save Failed',
            description: result.message || 'Could not save your preferences.',
            variant: 'destructive',
          });
          // Optionally revert state or re-fetch if save fails
        } else {
          toast({
            title: 'Preferences Saved',
            description: 'Your notification settings have been updated.',
            duration: 2000,
          });
        }
      });
    }
  };

  const handleSwitchChange = (field: keyof NotificationPreferencesData) => {
    const newPrefs = { ...prefs, [field]: !prefs[field] };
    handlePreferenceChange(newPrefs);
  };

  const handleRadioChange = (value: 'daily' | 'weekly' | 'off') => {
    const newPrefs = { ...prefs, emailSummaryFrequency: value };
    handlePreferenceChange(newPrefs);
  };

  if (authLoading || (!user && typeof window !== 'undefined')) {
    return <LoadingSpinner message="Loading Settings..." />;
  }
  if (isLoadingPrefs) {
    return <LoadingSpinner message="Loading your preferences..." />;
  }

  return (
    <div className="container mx-auto py-8 px-4 space-y-12">
      <Card className="shadow-lg border-primary/20">
        <CardHeader>
          <div className="flex items-center space-x-3">
            <BellRing className="w-8 h-8 text-primary" />
            <CardTitle className="text-2xl font-bold text-primary font-dmSans">Notification Preferences</CardTitle>
          </div>
          <CardDescription className="text-md text-muted-foreground">
            Manage how and when you receive updates and alerts from MarketMaestro. Changes are saved automatically.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* General Notifications */}
          <section>
            <h3 className="text-lg font-semibold text-primary mb-4 flex items-center">
              <MessageSquare className="w-5 h-5 mr-2 text-accent" />
              General Notifications
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg bg-card shadow-sm">
                <Label htmlFor="inAppNotifications" className="flex flex-col space-y-1">
                  <span>Enable In-App Notifications</span>
                  <span className="font-normal leading-snug text-muted-foreground text-sm">
                    Receive alerts and updates directly within the MarketMaestro app.
                  </span>
                </Label>
                <Switch
                  id="inAppNotifications"
                  checked={prefs.enableInAppNotifications}
                  onCheckedChange={() => handleSwitchChange('enableInAppNotifications')}
                  disabled={isPending || !currentUserId}
                />
              </div>
            </div>
          </section>

          <Separator />

          {/* Email Summaries */}
          <section>
            <h3 className="text-lg font-semibold text-primary mb-4 flex items-center">
              <Mail className="w-5 h-5 mr-2 text-accent" />
              Email Summaries
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg bg-card shadow-sm">
                <Label htmlFor="emailSummaries" className="flex flex-col space-y-1">
                  <span>Receive Email Summaries</span>
                  <span className="font-normal leading-snug text-muted-foreground text-sm">
                    Get periodic summaries of your marketing performance and insights.
                  </span>
                </Label>
                <Switch
                  id="emailSummaries"
                  checked={prefs.enableEmailSummaries}
                  onCheckedChange={() => handleSwitchChange('enableEmailSummaries')}
                  disabled={isPending || !currentUserId}
                />
              </div>
              {prefs.enableEmailSummaries && (
                <Card className="p-4 bg-card shadow-sm">
                  <Label className="text-base font-medium text-foreground">Summary Frequency</Label>
                  <RadioGroup
                    value={prefs.emailSummaryFrequency}
                    onValueChange={handleRadioChange}
                    className="mt-2 space-y-1"
                    disabled={isPending || !currentUserId}
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="daily" id="freq-daily" />
                      <Label htmlFor="freq-daily" className="font-normal">Daily</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="weekly" id="freq-weekly" />
                      <Label htmlFor="freq-weekly" className="font-normal">Weekly</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="off" id="freq-off" />
                      <Label htmlFor="freq-off" className="font-normal">Off (Unsubscribe from summaries)</Label>
                    </div>
                  </RadioGroup>
                </Card>
              )}
            </div>
          </section>

          <Separator />

          {/* Specific Alerts */}
          <section>
            <h3 className="text-lg font-semibold text-primary mb-4 flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2 text-accent" />
              Critical Alerts
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg bg-card shadow-sm">
                <Label htmlFor="alertPerformanceDips" className="flex flex-col space-y-1">
                  <span>Performance Dips</span>
                  <BarChart2 className="w-4 h-4 mr-1 inline-block text-muted-foreground" />
                  <span className="font-normal leading-snug text-muted-foreground text-sm">
                    Notify me of significant drops in campaign performance or key metrics.
                  </span>
                </Label>
                <Switch
                  id="alertPerformanceDips"
                  checked={prefs.alertForPerformanceDips}
                  onCheckedChange={() => handleSwitchChange('alertForPerformanceDips')}
                  disabled={isPending || !currentUserId}
                />
              </div>
              <div className="flex items-center justify-between p-4 border rounded-lg bg-card shadow-sm">
                <Label htmlFor="alertNewCompetitors" className="flex flex-col space-y-1">
                  <span>New Competitor Activity</span>
                   <Zap className="w-4 h-4 mr-1 inline-block text-muted-foreground" />
                  <span className="font-normal leading-snug text-muted-foreground text-sm">
                    Alert me about new major competitors or significant actions by existing ones.
                  </span>
                </Label>
                <Switch
                  id="alertNewCompetitors"
                  checked={prefs.alertForNewCompetitors}
                  onCheckedChange={() => handleSwitchChange('alertForNewCompetitors')}
                  disabled={isPending || !currentUserId}
                />
              </div>
              <div className="flex items-center justify-between p-4 border rounded-lg bg-card shadow-sm">
                <Label htmlFor="alertOpportunities" className="flex flex-col space-y-1">
                  <span>High-Impact Opportunities</span>
                  <Zap className="w-4 h-4 mr-1 inline-block text-muted-foreground" />
                  <span className="font-normal leading-snug text-muted-foreground text-sm">
                    Inform me about potential high-impact marketing opportunities or trends.
                  </span>
                </Label>
                <Switch
                  id="alertOpportunities"
                  checked={prefs.alertForOpportunities}
                  onCheckedChange={() => handleSwitchChange('alertForOpportunities')}
                  disabled={isPending || !currentUserId}
                />
              </div>
            </div>
          </section>
          
          {isPending && (
            <div className="flex items-center text-sm text-muted-foreground mt-4">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving preferences...
            </div>
          )}
          {!currentUserId && !authLoading && (
             <p className="text-sm text-destructive mt-4">User session not found. Cannot save preferences.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
