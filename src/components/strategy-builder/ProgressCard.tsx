
'use client';

import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Award, Share2 } from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';
import Image from 'next/image';

interface ProgressCardProps {
  progress: number;
}

export default function ProgressCard({ progress }: ProgressCardProps) {

  const handleShare = (platform: 'facebook' | 'whatsapp') => {
    const shareUrl = encodeURIComponent(window.location.href);
    const shareText = encodeURIComponent("I just completed my marketing strategy blueprint on xveil.ai! ✨");
    const badgeImageUrl = "https://firebasestorage.googleapis.com/v0/b/zamzi-connect.firebasestorage.app/o/badge.png?alt=media&token=c011e40a-5c3b-46e3-9828-09553f19e4a5";

    let url = '';
    if (platform === 'facebook') {
      // Facebook's sharer.php doesn't pre-fill text, but it will use the page's meta tags.
      url = `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}&quote=${shareText}`;
    } else if (platform === 'whatsapp') {
      url = `https://api.whatsapp.com/send?text=${shareText}%0A${shareUrl}`;
    }

    if (url) {
        window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <Card className="shadow-lg border-primary/20">
      <CardHeader>
        <div className="flex items-center space-x-3">
          <CheckCircle className="w-8 h-8 text-primary" />
          <CardTitle className="text-2xl font-bold text-primary font-dmSans">Your Strategy Progress</CardTitle>
        </div>
        <CardDescription className="text-md text-muted-foreground">
          Complete all four sections to build your comprehensive marketing strategy.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center space-x-4">
          <Progress value={progress} className="w-full h-4" />
          <span className="text-lg font-bold text-primary">{progress}%</span>
        </div>
        {progress === 100 && (
          <div className="mt-8 p-6 rounded-lg bg-gradient-to-br from-primary/20 via-accent/20 to-secondary/20 border border-accent/50 shadow-xl text-center flex flex-col items-center animate-in fade-in-50 zoom-in-95 duration-500">
            <Award className="w-16 h-16 text-amber-400 drop-shadow-[0_4px_10px_rgba(251,191,36,0.5)] animate-bounce" />
            <h3 className="text-2xl font-bold text-accent mt-4">Congratulations!</h3>
            <p className="text-muted-foreground mt-2 mb-4">You've completed your strategy blueprint. Share your achievement!</p>
            <Image 
                src="https://firebasestorage.googleapis.com/v0/b/zamzi-connect.firebasestorage.app/o/badge.png?alt=media&token=c011e40a-5c3b-46e3-9828-09553f19e4a5" 
                alt="Completion Badge" 
                width={150} 
                height={150}
                data-ai-hint="futuristic badge"
                className="mb-6 rounded-full shadow-2xl hover:scale-105 transition-transform duration-300"
            />
            <div className="flex items-center justify-center gap-4">
                <Button onClick={() => handleShare('facebook')} className="bg-[#1877F2] hover:bg-[#166fe5] text-white">
                    <Share2 className="w-4 h-4 mr-2"/> Share on Facebook
                </Button>
                <Button onClick={() => handleShare('whatsapp')} className="bg-[#25D366] hover:bg-[#1ebe5b] text-white">
                    <Share2 className="w-4 h-4 mr-2"/> Share on WhatsApp
                </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
