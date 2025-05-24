
'use client';

import type { GenerateAudienceInsightsOutput } from '@/ai/flows/generate-audience-insights';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Lightbulb, BarChartBig, MessageSquareText, Users, Target, AlertTriangle } from 'lucide-react';

interface AudienceInsightsDisplayProps {
  insights: GenerateAudienceInsightsOutput;
}

function getChannelIcon(channelName: string) {
  const lowerChannel = channelName.toLowerCase();
  if (lowerChannel.includes('instagram')) return <Users className="w-5 h-5 text-pink-500" />;
  if (lowerChannel.includes('tiktok')) return <Users className="w-5 h-5 text-black" />; // Placeholder, TikTok has a complex logo
  if (lowerChannel.includes('linkedin')) return <Users className="w-5 h-5 text-blue-700" />;
  if (lowerChannel.includes('facebook')) return <Users className="w-5 h-5 text-blue-600" />;
  if (lowerChannel.includes('blog')) return <MessageSquareText className="w-5 h-5 text-orange-500" />;
  if (lowerChannel.includes('email') || lowerChannel.includes('newsletter')) return <MessageSquareText className="w-5 h-5 text-teal-500" />;
  if (lowerChannel.includes('youtube')) return <Users className="w-5 h-5 text-red-600" />;
  if (lowerChannel.includes('pinterest')) return <Users className="w-5 h-5 text-red-700" />;
  return <BarChartBig className="w-5 h-5 text-muted-foreground" />;
}

function getPriorityBadgeVariant(priority: 'High' | 'Medium' | 'Low' | string) {
  switch (priority) {
    case 'High':
      return 'destructive'; // Destructive variant often has a strong color
    case 'Medium':
      return 'secondary';
    case 'Low':
      return 'outline';
    default:
      return 'default';
  }
}


export default function AudienceInsightsDisplay({ insights }: AudienceInsightsDisplayProps) {
  if (!insights || 
      (!insights.suggestedMarketingChannels?.length && 
       !insights.contentThemeSuggestions?.length && 
       !insights.specificContentIdeas?.length)) {
    return (
        <div className="flex flex-col items-center justify-center text-center p-6 bg-secondary/30 rounded-lg">
            <AlertTriangle className="w-12 h-12 text-amber-500 mb-4" />
            <p className="text-lg font-semibold text-foreground">No Insights Generated</p>
            <p className="text-sm text-muted-foreground">The AI couldn't generate insights with the current profile information. Try adding more details.</p>
        </div>
    );
  }

  return (
    <div className="space-y-6">
      {insights.suggestedMarketingChannels && insights.suggestedMarketingChannels.length > 0 && (
        <section>
          <h3 className="text-xl font-semibold mb-3 text-primary flex items-center">
            <Target className="w-6 h-6 mr-2 text-accent" />
            Recommended Marketing Channels
          </h3>
          <Accordion type="single" collapsible className="w-full">
            {insights.suggestedMarketingChannels.map((channel, index) => (
              <AccordionItem value={`channel-${index}`} key={`channel-${index}`} className="bg-card border rounded-lg mb-2 shadow-sm hover:shadow-md transition-shadow">
                <AccordionTrigger className="px-4 py-3 text-left hover:no-underline">
                  <div className="flex items-center space-x-3">
                    {getChannelIcon(channel.channelName)}
                    <span className="font-medium text-foreground">{channel.channelName}</span>
                    <Badge variant={getPriorityBadgeVariant(channel.priority)} className="ml-auto text-xs">
                      {channel.priority} Priority
                    </Badge>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-3 pt-1 text-sm text-muted-foreground">
                  {channel.reasoning}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      )}

      {insights.contentThemeSuggestions && insights.contentThemeSuggestions.length > 0 && (
        <section>
          <h3 className="text-xl font-semibold mb-3 text-primary flex items-center">
            <Lightbulb className="w-6 h-6 mr-2 text-accent" />
            Content Theme Suggestions
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {insights.contentThemeSuggestions.map((theme, index) => (
              <Card key={`theme-${index}`} className="bg-secondary/50 p-4 rounded-lg shadow">
                <p className="text-sm font-medium text-foreground">{theme}</p>
              </Card>
            ))}
          </div>
        </section>
      )}

      {insights.specificContentIdeas && insights.specificContentIdeas.length > 0 && (
        <section>
          <h3 className="text-xl font-semibold mb-4 text-primary flex items-center">
            <BarChartBig className="w-6 h-6 mr-2 text-accent" />
            Specific Content Ideas
          </h3>
          <div className="space-y-4">
            {insights.specificContentIdeas.map((idea, index) => (
              <Card key={`idea-${index}`} className="p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                <CardHeader className="p-0 mb-2">
                    <CardTitle className="text-md font-semibold text-foreground">{idea.idea}</CardTitle>
                </CardHeader>
                <CardContent className="p-0 space-y-2">
                    <div className="flex items-center space-x-2 text-xs">
                        <Badge variant="outline" className="border-primary/50 text-primary">Channel: {idea.targetChannel}</Badge>
                        <Badge variant="outline" className="border-accent/70 text-accent">Type: {idea.contentType}</Badge>
                    </div>
                    {idea.callToActionExample && (
                    <p className="text-xs text-muted-foreground italic">Example CTA: &quot;{idea.callToActionExample}&quot;</p>
                    )}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
