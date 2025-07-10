
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Palette, ArrowRight } from 'lucide-react';
import CanvaEmbed from '@/components/canva/CanvaEmbed';

export default function DesignPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return <LoadingSpinner message="Loading Design Editor..." />;
  }

  const handleSaveAndContinue = (designId: string) => {
    // This function will be triggered by the CanvaEmbed component when the design is complete.
    // In the future, this will trigger the Canva export and upload logic.
    // For now, it just navigates to the next step.
    console.log(`Simulating save and continue for design ID: ${designId}...`);
    // Here we would pass the designId or resulting image URL to the next page.
    // For now, we just navigate.
    router.push('/create/configure');
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Palette className="w-8 h-8 text-primary" />
              <CardTitle className="text-2xl font-bold text-primary font-dmSans">
                1. Create Your Design
              </CardTitle>
            </div>
            {/* The primary action is now implicitly handled by closing the Canva editor */}
            <p className="text-sm text-muted-foreground">Close the editor when you're done to continue.</p>
          </div>
          <CardDescription className="text-md text-muted-foreground pl-12">
            Use the editor below to create your visual content.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* This is the placeholder for the embedded Canva experience. */}
          <div className="w-full h-[70vh] bg-muted/50 border-2 border-dashed rounded-lg flex items-center justify-center">
             <CanvaEmbed onSaveAndContinue={handleSaveAndContinue} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
