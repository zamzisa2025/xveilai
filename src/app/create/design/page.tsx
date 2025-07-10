
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Palette, ArrowRight } from 'lucide-react';
import Link from 'next/link';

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

  const handleSaveAndContinue = () => {
    // In the future, this will trigger the Canva export and upload logic.
    // For now, it just navigates to the next step.
    console.log('Simulating save and continue...');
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
            <Button onClick={handleSaveAndContinue}>
              Save & Continue
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
          <CardDescription className="text-md text-muted-foreground pl-12">
            Use the editor below to create your visual content. When you're done, click "Save & Continue".
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="w-full aspect-square bg-muted/50 border-2 border-dashed border-muted-foreground/30 rounded-lg flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              <p className="font-semibold text-lg">Canva Editor Goes Here</p>
              <p className="text-sm">This is the placeholder for the embedded Canva experience.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

    