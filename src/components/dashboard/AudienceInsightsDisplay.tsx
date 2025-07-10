
'use client';

import type { GenerateAudienceInsightsOutput } from '@/ai/flows/generate-audience-insights';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Lightbulb, BarChartBig, MessageSquareText, Users, Target, AlertTriangle, ThumbsUp, TrendingUp, Newspaper, Instagram, Music, Linkedin, Facebook } from 'lucide-react';

interface AudienceInsightsDisplayProps {
  insights: GenerateAudienceInsightsOutput;
}

function getChannelIcon(channelName: string) {
  const lowerChannel = channelName.toLowerCase();
  if (lowerChannel.includes('instagram')) return <Instagram className="w-5 h-5 text-pink-500" />;
  if (lowerChannel.includes('tiktok')) return <Music className="w-5 h-5 text-black" />;
  if (lowerChannel.includes('linkedin')) return <Linkedin className="w-5 h-5 text-blue-700" />;
  if (lowerChannel.includes('facebook')) return <Facebook className="w-5 h-5 text-blue-600" />;
  if (lowerChannel.includes('blog')) return <Newspaper className="w-5 h-5 text-orange-500" />;
  if (lowerChannel.includes('email') || lowerChannel.includes('newsletter')) return <MessageSquareText className="w-5 h-5 text-teal-500" />;
  if (lowerChannel.includes('youtube')) return <Users className="w-5 h-5 text-red-600" />;
  if (lowerChannel.includes('pinterest')) return <Users className="w-5 h-5 text-red-700" />; // Using Users as a generic social icon
  return <BarChartBig className="w-5 h-5 text-muted-foreground" />;
}

function getPriorityBadgeVariant(priority: 'High' | 'Medium' | 'Low' | string) {
  switch (priority) {
    case 'High':
      return 'destructive'; 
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
      (!Array.isArray(insights.suggestedMarketingChannels) || !insights.suggestedMarketingChannels.length) && 
      (!Array.isArray(insights.contentThemeSuggestions) || !insights.contentThemeSuggestions.length) && 
      (!Array.isArray(insights.specificContentIdeas) || !insights.specificContentIdeas.length)) {
    return (
        <div className="flex flex-col items-center justify-center text-center p-6 rounded-lg">
            <AlertTriangle className="w-12 h-12 text-amber-500 mb-4" />
            <p className="text-lg font-semibold text-foreground">No Insights Generated</p>
            <p className="text-sm text-muted-foreground">The AI couldn't generate insights with the current profile information. Try adding more details to your Business Profile.</p>
        </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* WHERE to post */}
      {Array.isArray(insights.suggestedMarketingChannels) && insights.suggestedMarketingChannels.length > 0 && (
        <section>
          <h3 className="text-xl font-semibold mb-4 text-primary flex items-center">
            <Target className="w-6 h-6 mr-3 text-accent" />
            WHERE to Market: Recommended Channels
          </h3>
          <Accordion type="single" collapsible className="w-full space-y-2">
            {insights.suggestedMarketingChannels.map((channel, index) => (
              <AccordionItem value={`channel-${index}`} key={`channel-${index}`} className="border rounded-lg shadow-sm">
                <AccordionTrigger className="px-4 py-3 text-left hover:no-underline text-base">
                  <div className="flex items-center space-x-3 w-full">
                    {getChannelIcon(channel.channelName)}
                    <span className="font-medium text-foreground flex-grow">{channel.channelName}</span>
                    <Badge variant={getPriorityBadgeVariant(channel.priority)} className="ml-auto text-xs whitespace-nowrap">
                      {channel.priority} Priority
                    </Badge>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4 pt-1 text-sm text-muted-foreground">
                  {channel.reasoning}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      )}

      {/* WHAT to talk about */}
      {Array.isArray(insights.contentThemeSuggestions) && insights.contentThemeSuggestions.length > 0 && (
        <section>
          <h3 className="text-xl font-semibold mb-4 text-primary flex items-center">
            <ThumbsUp className="w-6 h-6 mr-3 text-accent" />
            WHAT to Talk About: Content Themes
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {insights.contentThemeSuggestions.map((theme, index) => (
              <Card key={`theme-${index}`} className="p-4 rounded-lg shadow-sm">
                <div className="flex items-start">
                  <Lightbulb className="w-5 h-5 mr-3 mt-1 text-primary shrink-0" />
                  <p className="text-sm font-medium text-foreground">{theme}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* HOW to say it */}
      {Array.isArray(insights.specificContentIdeas) && insights.specificContentIdeas.length > 0 && (
        <section>
          <h3 className="text-xl font-semibold mb-4 text-primary flex items-center">
            <TrendingUp className="w-6 h-6 mr-3 text-accent" />
            HOW to Say It: Specific Content Ideas
          </h3>
          <div className="space-y-4">
            {insights.specificContentIdeas.map((idea, index) => (
              <Card key={`idea-${index}`} className="p-4 rounded-lg shadow-sm">
                <CardHeader className="p-0 mb-2">
                    <CardTitle className="text-md font-semibold text-foreground">{idea.idea}</CardTitle>
                </CardHeader>
                <CardContent className="p-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                        <Badge variant="outline" className="border-primary/50 text-primary py-0.5 px-2">Channel: {idea.targetChannel}</Badge>
                        <Badge variant="outline" className="border-accent/70 text-accent py-0.5 px-2">Type: {idea.contentType}</Badge>
                    </div>
                    {idea.callToActionExample && (
                    <p className="text-sm text-foreground pt-1">
                      <span className="font-semibold">Example CTA:</span> <span className="font-normal text-muted-foreground">&quot;{idea.callToActionExample}&quot;</span>
                    </p>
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
