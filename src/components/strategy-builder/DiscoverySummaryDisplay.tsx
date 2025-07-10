
'use client';

import type { GenerateDiscoverySummaryOutput } from '@/ai/flows/generate-discovery-summary';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ThumbsUp, ThumbsDown, Lightbulb, AlertTriangle, Sparkles, FileText, CheckCircle } from 'lucide-react';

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
    <Card className="shadow-xl border-accent/30 mt-8">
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
        <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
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
  );
}
