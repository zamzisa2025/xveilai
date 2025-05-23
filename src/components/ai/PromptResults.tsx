'use client';

import type { GenerateMarketingPromptsOutput } from '@/ai/flows/generate-marketing-prompts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';

interface PromptResultsProps {
  results: GenerateMarketingPromptsOutput;
}

export default function PromptResults({ results }: PromptResultsProps) {
  if (!results || !results.suggestedPrompts || results.suggestedPrompts.length === 0) {
    return null;
  }

  return (
    <Card className="shadow-lg mt-8">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-primary font-dmSans">Suggested Marketing Prompts</CardTitle>
        <CardDescription>Here are some AI-generated ideas to kickstart your content:</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-4">
          {results.suggestedPrompts.map((prompt, index) => (
            <li key={index} className="flex items-start p-4 bg-secondary/50 rounded-md">
              <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-1 shrink-0" />
              <p className="text-foreground">{prompt}</p>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
