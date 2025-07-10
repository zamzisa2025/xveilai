
'use client';

import type { GenerateDiscoverySummaryOutput } from '@/ai/flows/generate-discovery-summary';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ThumbsUp, ThumbsDown, Lightbulb, AlertTriangle, Sparkles, FileText, CheckCircle, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface DiscoverySummaryDisplayProps {
  summary: GenerateDiscoverySummaryOutput;
}

interface SummarySectionProps {
  title: string;
  content: string;
  icon: React.ReactNode;
}

const SummarySection = ({ title, content, icon }: SummarySectionProps) => {
  const items = content.split('\n').map(item => item.trim().replace(/^-/,'').trim()).filter(Boolean);
  return (
    <div>
      <h3 className="text-lg font-semibold mb-3 text-primary flex items-center">
        {icon}
        {title}
      </h3>
      <ul className="space-y-2 pl-2">
        {items.map((item, index) => (
          <li key={index} className="flex items-start">
            <CheckCircle className="w-5 h-5 text-green-500 mr-3 mt-1 shrink-0" />
            <p className="text-muted-foreground">{item}</p>
          </li>
        ))}
      </ul>
    </div>
  );
};


export default function DiscoverySummaryDisplay({ summary }: DiscoverySummaryDisplayProps) {
  return (
    <div className="space-y-8">
        <Card>
          <CardHeader>
              <div className="flex items-center space-x-3">
                  <Sparkles className="w-8 h-8 text-accent" />
                  <CardTitle className="text-2xl font-bold text-accent font-dmSans">AI Strategic Summary</CardTitle>
              </div>
              <CardDescription className="text-md text-muted-foreground pt-2">
                  Here is a high-level strategic overview based on your business profile.
              </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="p-4 bg-primary/5 rounded-lg">
                <h4 className="font-semibold text-primary flex items-center mb-2"><FileText className="w-4 h-4 mr-2"/>Overall Assessment</h4>
                <p className="text-sm text-muted-foreground">{summary.overallSummary}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <SummarySection title="Strengths" content={summary.strengths} icon={<ThumbsUp className="w-5 h-5 mr-2 text-green-600"/>} />
              <SummarySection title="Weaknesses" content={summary.weaknesses} icon={<ThumbsDown className="w-5 h-5 mr-2 text-red-600"/>} />
              <SummarySection title="Opportunities" content={summary.opportunities} icon={<Lightbulb className="w-5 h-5 mr-2 text-yellow-500"/>} />
              <SummarySection title="Threats" content={summary.threats} icon={<AlertTriangle className="w-5 h-5 mr-2 text-orange-600"/>} />
            </div>
          </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <div className="flex items-center space-x-3">
                    <Edit className="w-8 h-8 text-primary" />
                    <CardTitle className="text-2xl font-bold text-primary font-dmSans">Not quite right? Get better results.</CardTitle>
                </div>
                <CardDescription className="text-md text-muted-foreground pt-2">
                    The AI's summary is only as good as the information you provide. For a more accurate analysis, try refining your Business Profile.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <ul className="list-disc list-outside pl-5 space-y-3 text-muted-foreground text-sm">
                    <li>If the <strong>Strengths</strong> are missing, try elaborating on what makes your business unique in the `Unique Selling Proposition` or `Brand Pillars` sections of your profile.</li>
                    <li>If the <strong>Weaknesses</strong> seem too generic, provide a more candid description of your `Key Competitors` and what they do well.</li>
                    <li>For more relevant <strong>Opportunities</strong>, enhance the description of your `Target Audience` and the specific `Audience Pain Points` they face.</li>
                    <li>If the <strong>Threats</strong> are unclear, expand on your `Key Competitors` and mention any challenges you foresee in your `Business Niche`.</li>
                </ul>
                <Button asChild className="mt-6">
                    <Link href="/dashboard">
                        <Edit className="w-4 h-4 mr-2" />
                        Tweak Your Business Profile
                    </Link>
                </Button>
            </CardContent>
        </Card>
    </div>
  );
}
