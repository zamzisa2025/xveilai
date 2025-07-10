'use client';

import { useEffect, useState } from 'react';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Award, Share2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

interface ProgressCardProps {
  sections: Array<{
    title: string;
    completionKey: string;
  }>;
}

const ProgressCard = ({ sections }: ProgressCardProps) => {
  const [progress, setProgress] = useState(0);
  const { businessProfile } = useAuth();

  useEffect(() => {
    // This effect should run only on the client-side
    const totalSections = sections.length;
    if (totalSections === 0) return;

    // Automatically mark discovery as complete if the profile has a name
    // This is a proxy for the user having started to fill it out.
    if (businessProfile?.name) {
        localStorage.setItem('strategyBuilder_discoveryCompleted', 'true');
    }

    const completedSections = sections.filter(section => localStorage.getItem(section.completionKey) === 'true').length;
    const calculatedProgress = (completedSections / totalSections) * 100;
    setProgress(calculatedProgress);

    // Optional: Listen for storage changes to update progress in real-time across tabs
    const handleStorageChange = () => {
        if (businessProfile?.name) {
            localStorage.setItem('strategyBuilder_discoveryCompleted', 'true');
        }
        const updatedCompletedSections = sections.filter(section => localStorage.getItem(section.completionKey) === 'true').length;
        setProgress((updatedCompletedSections / totalSections) * 100);
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
        window.removeEventListener('storage', handleStorageChange);
    };

  }, [sections, businessProfile]);

  const shareText = "I've just completed my marketing strategy foundation on xveil.ai! ✨ Ready to grow my brand. #MarketingStrategy #AIforMarketing #xveilAI";
  const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=https://xveil.ai&quote=${encodeURIComponent(shareText)}`;
  const whatsappShareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;

  const isComplete = progress >= 100;

  return (
    <Card className={cn(
        "w-full max-w-2xl mx-auto shadow-lg transition-all duration-500",
        isComplete ? 'border-green-500 bg-green-50' : 'border-primary/20'
    )}>
      <CardHeader>
        <CardTitle className="text-xl font-bold text-primary">Your Strategy Progress</CardTitle>
        <CardDescription>Complete all sections to build a robust marketing foundation.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center space-x-4">
          <Progress value={progress} className="w-full" />
          <span className="text-lg font-semibold text-primary">{Math.round(progress)}%</span>
        </div>

        {isComplete && (
            <div className="!mt-6 p-4 bg-gradient-to-r from-primary via-accent to-primary/80 rounded-lg text-center shadow-inner animate-in fade-in-50 slide-in-from-bottom-5 duration-500">
                <Award className="w-16 h-16 mx-auto text-primary-foreground drop-shadow-lg animate-bounce" />
                <h3 className="text-2xl font-bold text-primary-foreground mt-2">Congratulations!</h3>
                <p className="text-primary-foreground/90 mt-1 mb-4">You've completed the Strategy Builder!</p>
                <div className="flex items-center justify-center gap-4">
                    <Button onClick={() => window.open(facebookShareUrl, '_blank')} className="bg-white text-blue-600 hover:bg-gray-100">
                        <Share2 className="w-4 h-4 mr-2" /> Share on Facebook
                    </Button>
                    <Button onClick={() => window.open(whatsappShareUrl, '_blank')} className="bg-white text-green-500 hover:bg-gray-100">
                        <Share2 className="w-4 h-4 mr-2" /> Share on WhatsApp
                    </Button>
                </div>
            </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ProgressCard;
