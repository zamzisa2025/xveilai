
'use client';

import type { GenerateMarketingPromptsOutput } from '@/ai/flows/generate-marketing-prompts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, TrendingUp, Hash } from 'lucide-react';

interface PromptResultsProps {
  results: GenerateMarketingPromptsOutput;
}

export default function PromptResults({ results }: PromptResultsProps) {
  if (!results || 
      (!results.suggestedPrompts?.length && 
       !results.trendingHashtags?.length && 
       !results.relevantHashtags?.length)) {
    return null;
  }

  return (
    <Card className="shadow-lg mt-8">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-primary font-dmSans">AI Generated Marketing Content</CardTitle>
        <CardDescription>Here are some AI-generated ideas to kickstart your campaigns:</CardDescription>
      </CardHeader>
      <CardContent>
        {results.suggestedPrompts && results.suggestedPrompts.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-3 text-primary flex items-center">
              <CheckCircle className="w-5 h-5 mr-2 text-green-500" />
              Suggested Prompts
            </h3>
            <ul className="space-y-4">
              {results.suggestedPrompts.map((prompt, index) => (
                <li key={`prompt-${index}`} className="flex items-start p-3 bg-secondary/50 rounded-md">
                  <CheckCircle className="w-5 h-5 text-green-600 mr-3 mt-1 shrink-0" />
                  <p className="text-foreground">{prompt}</p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {results.trendingHashtags && results.trendingHashtags.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-3 text-accent flex items-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              Trending Hashtags
            </h3>
            <div className="flex flex-wrap gap-2">
              {results.trendingHashtags.map((tag, index) => (
                <Badge key={`trending-${index}`} variant="secondary" className="text-xs bg-accent text-accent-foreground hover:bg-accent/90 py-0.5 px-2">
                  #{tag.replace(/^#/, '')}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {results.relevantHashtags && results.relevantHashtags.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold mb-3 text-primary flex items-center">
              <Hash className="w-5 h-5 mr-2" />
              Relevant Hashtags
            </h3>
            <div className="flex flex-wrap gap-2">
              {results.relevantHashtags.map((tag, index) => (
                <Badge key={`relevant-${index}`} variant="outline" className="text-xs border-primary/50 text-primary hover:bg-primary/10 py-0.5 px-2">
                  #{tag.replace(/^#/, '')}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
