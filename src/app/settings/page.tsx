
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { BellRing, Mail, MessageSquare, AlertTriangle, Zap, BarChart2 } from 'lucide-react';

// Placeholder for where user preferences would be saved/loaded if implemented
interface NotificationPreferences {
  enableInAppNotifications: boolean;
  enableEmailSummaries: boolean;
  emailSummaryFrequency: 'daily' | 'weekly' | 'off';
  alertForPerformanceDips: boolean;
  alertForNewCompetitors: boolean;
  alertForOpportunities: boolean;
}

export default function SettingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  // For now, these states are local and not persisted
  const [prefs, setPrefs] = useState<NotificationPreferences>({
    enableInAppNotifications: true,
    enableEmailSummaries: true,
    emailSummaryFrequency: 'weekly',
    alertForPerformanceDips: true,
    alertForNewCompetitors: false,
    alertForOpportunities: true,
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const handleSwitchChange = (field: keyof NotificationPreferences) => {
    setPrefs((currentPrefs) => ({ ...currentPrefs, [field]: !currentPrefs[field] }));
    // In a real app, you would call a server action here to save the preference
  };

  const handleRadioChange = (value: 'daily' | 'weekly' | 'off') => {
    setPrefs((currentPrefs) => ({ ...currentPrefs, emailSummaryFrequency: value }));
    // In a real app, save this preference
  };

  if (authLoading || (!user && typeof window !== 'undefined')) {
    return <LoadingSpinner message="Loading Settings..." />;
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
            Manage how and when you receive updates and alerts from MarketMaestro.
            <br />
            <span className="text-xs italic">(Note: These settings are currently visual placeholders and do not save.)</span>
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
                />
              </div>
              {prefs.enableEmailSummaries && (
                <Card className="p-4 bg-card shadow-sm">
                  <Label className="text-base font-medium text-foreground">Summary Frequency</Label>
                  <RadioGroup
                    value={prefs.emailSummaryFrequency}
                    onValueChange={handleRadioChange}
                    className="mt-2 space-y-1"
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
                />
              </div>
            </div>
          </section>
          
          <div className="pt-4 text-center">
            <Button 
              onClick={() => alert("In a real app, preferences would be saved!")}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              Save Preferences (Placeholder)
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
