
'use client';

import type { GenerateDiscoverySummaryOutput } from '@/ai/flows/generate-discovery-summary';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ThumbsUp, ThumbsDown, Lightbulb, AlertTriangle, Sparkles, FileText, CheckCircle, Edit, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';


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
                    <HelpCircle className="w-8 h-8 text-primary" />
                    <CardTitle className="text-2xl font-bold text-primary font-dmSans">How to Tweak Your AI Summary</CardTitle>
                </div>
                <CardDescription className="text-md text-muted-foreground pt-2">
                    The AI's summary is a direct reflection of your Business Profile. Better input leads to better output. Here's how to refine it:
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Accordion type="single" collapsible className="w-full">
                    <AccordionItem value="item-1">
                        <AccordionTrigger>My 'Strengths' seem generic.</AccordionTrigger>
                        <AccordionContent>
                            <p className="text-muted-foreground mb-2">
                                To get specific strengths, focus on the <strong>Unique Selling Proposition (USP)</strong> and <strong>Brand Pillars</strong> fields in your profile.
                            </p>
                            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                                <li><strong>Instead of:</strong> "We offer high-quality products."</li>
                                <li><strong>Try:</strong> "Our products are handmade in-house using locally-sourced, sustainable materials, which no competitor does."</li>
                                <li><strong>Ask yourself:</strong> What is the one thing we do that is truly difficult for others to copy? Be specific about materials, processes, or service guarantees.</li>
                            </ul>
                        </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="item-2">
                        <AccordionTrigger>The 'Weaknesses' are not quite right.</AccordionTrigger>
                        <AccordionContent>
                           <p className="text-muted-foreground mb-2">
                                For more accurate weaknesses, be brutally honest in the <strong>Key Competitors</strong> field. The AI learns from your assessment of others.
                            </p>
                            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                                <li><strong>Instead of:</strong> "Competitor A is a large company."</li>
                                <li><strong>Try:</strong> "Competitor A has a huge marketing budget and can outspend us on ads. Their pricing is 20% lower than ours."</li>
                                <li><strong>Ask yourself:</strong> If you lost a customer to a competitor, what was the most likely reason? Price? Features? Brand recognition?</li>
                            </ul>
                        </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="item-3">
                        <AccordionTrigger>The 'Opportunities' don't fit my business.</AccordionTrigger>
                        <AccordionContent>
                             <p className="text-muted-foreground mb-2">
                                Better opportunities come from a deep understanding of your customer. Refine your <strong>Target Audience</strong> and <strong>Audience Pain Points</strong> fields.
                            </p>
                            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                                <li><strong>Instead of:</strong> "Our audience is busy professionals."</li>
                                <li><strong>Try:</strong> "Our audience are project managers aged 30-45 who are frustrated with juggling three different software tools and wasting time on manual reporting."</li>
                                <li><strong>Ask yourself:</strong> What is the deep-down frustration my ideal customer feels every day that my product can solve?</li>
                            </ul>
                        </AccordionContent>
                    </AccordionItem>
                     <AccordionItem value="item-4">
                        <AccordionTrigger>The 'Threats' are too vague.</AccordionTrigger>
                        <AccordionContent>
                           <p className="text-muted-foreground mb-2">
                                To identify real threats, think about future risks in your <strong>Business Niche</strong> and when describing your <strong>Key Competitors</strong>.
                            </p>
                            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                                <li><strong>Instead of:</strong> "The market might change."</li>
                                <li><strong>Try:</strong> "A major new technology (like AI-driven automation) could make our manual service obsolete in 2-3 years. Competitor B just raised $5M and is likely to start a price war."</li>
                                <li><strong>Ask yourself:</strong> What trend or event could seriously hurt my business in the next year?</li>
                            </ul>
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
                <Button asChild className="mt-6">
                    <Link href="/dashboard">
                        <Edit className="w-4 h-4 mr-2" />
                        Go to Business Profile
                    </Link>
                </Button>
            </CardContent>
        </Card>
    </div>
  );
}
