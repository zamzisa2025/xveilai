
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckSquare, ChevronLeft } from 'lucide-react';

export default function CrmBestPracticesPage() {
  const { user, loading } = useAuth(); // Using mock user from AuthContext workaround
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user && typeof window !== 'undefined') {
      // This logic might be redundant if AuthContext correctly handles redirects for protected routes
      // router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || (!user && typeof window !== 'undefined')) {
    return <LoadingSpinner message="Loading CRM Best Practices..." />;
  }

  return (
    <div className="container mx-auto py-8 px-4 space-y-8">
      <Button variant="outline" onClick={() => router.push('/strategy-builder')} className="mb-6">
        <ChevronLeft className="w-4 h-4 mr-2" />
        Back to Strategy Builder
      </Button>

      <Card className="shadow-lg border-primary/20">
        <CardHeader>
          <div className="flex items-center space-x-3">
            <CheckSquare className="w-8 h-8 text-primary" />
            <CardTitle className="text-2xl font-bold text-primary font-dmSans">CRM Best Practices Checklist</CardTitle>
          </div>
          <CardDescription className="text-md text-muted-foreground">
            Unlock the full potential of your customer relationships. This section will guide you through essential CRM strategies and best practices.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="p-6 bg-secondary/30 rounded-lg">
            <h3 className="text-xl font-semibold text-primary mb-3">What You&apos;ll Find Here (Content Coming Soon)</h3>
            <p className="text-muted-foreground mb-4">
              This area will soon feature a comprehensive checklist and actionable tips covering key aspects of Customer Relationship Management, including:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2">
              <li>Choosing the right CRM system for your business size and needs.</li>
              <li>Data collection strategies: What to track and how to gather it ethically.</li>
              <li>Segmentation techniques for personalized communication.</li>
              <li>Lead nurturing workflows and automation.</li>
              <li>Customer service excellence: Using CRM to improve support.</li>
              <li>Sales pipeline management and forecasting.</li>
              <li>Measuring CRM success: Key metrics and reporting.</li>
              <li>Integrating CRM with other marketing tools.</li>
              <li>Maintaining data hygiene and GDPR compliance.</li>
              <li>Building a customer-centric culture with CRM.</li>
            </ul>
            <p className="text-muted-foreground mt-4">
              Our goal is to provide you with a practical guide to implementing and optimizing CRM practices that drive growth and customer loyalty.
            </p>
          </div>
          
          {/* Placeholder for future interactive checklist or AI-generated content */}
          <div className="text-center py-8">
            <p className="text-lg text-muted-foreground">Detailed checklist and interactive tools are under development. Stay tuned!</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
