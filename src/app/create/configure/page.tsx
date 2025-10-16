
'use client';

import { useEffect, useState, useTransition, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { FileText, Send, Facebook, Instagram, Music, Cloud, ArrowLeft, Sparkles, Loader2, Lightbulb } from 'lucide-react';
import { useImageStore } from '@/store/imageStore';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { generateCaptionSuggestions, type GenerateCaptionSuggestionsInput } from '@/ai/flows/generate-caption-suggestions';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { v4 as uuidv4 } from 'uuid';
import { handlePublish } from '@/actions/publish';

const socialPlatforms = [
  { id: 'facebook', name: 'Facebook', icon: <Facebook className="w-5 h-5 text-blue-600" /> },
  { id: 'instagram', name: 'Instagram', icon: <Instagram className="w-5 h-5 text-pink-500" /> },
  { id: 'tiktok', name: 'TikTok', icon: <Image src="https://firebasestorage.googleapis.com/v0/b/zamzi-connect.firebasestorage.app/o/tiktoknobg.png?alt=media&token=6626f07c-4881-49d0-bb42-709d76b151e4" alt="TikTok Logo" width={20} height={20} className="w-5 h-5" /> },
  { id: 'bluesky', name: 'Bluesky', icon: <Cloud className="w-5 h-5 text-sky-400" /> },
];

export default function ConfigurePage() {
  const { user, loading, businessProfile } = useAuth();
  const router = useRouter();
  const { imageUrl, imageFile } = useImageStore();
  const { toast } = useToast();
  const [isAiPending, startAiTransition] = useTransition();
  const [isPublishPending, startPublishTransition] = useTransition();
  const [caption, setCaption] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);
  
  useEffect(() => {
    if (!loading && !imageUrl) {
        router.push('/create/design');
    }
  }, [loading, router, imageUrl]);

  const handleGenerateCaptions = () => {
    if (!businessProfile) {
        toast({
            title: 'Business Profile Needed',
            description: 'Please complete your business profile on the dashboard to generate captions.',
            variant: 'destructive',
        });
        return;
    }
    
    startAiTransition(async () => {
        try {
            const input: GenerateCaptionSuggestionsInput = {
                businessNiche: businessProfile.niche || '',
                businessProduct: businessProfile.product || '',
                brandVoice: businessProfile.brandVoice || businessProfile.tone,
                imageDescription: 'A user-uploaded image for a social media post.', // Basic description
            };
            const result = await generateCaptionSuggestions(input);
            setSuggestions(result.suggestedCaptions);
            setIsDialogOpen(true);
            toast({
                title: 'Suggestions Ready!',
                description: 'AI has generated some caption ideas for you.',
            });
        } catch (error) {
            console.error('Error generating captions:', error);
            toast({
                title: 'Generation Failed',
                description: (error as Error).message || 'Could not generate captions.',
                variant: 'destructive',
            });
        }
    });
  };
  
  const handleSelectSuggestion = (suggestion: string) => {
    setCaption(suggestion);
    setIsDialogOpen(false);
  };
  
  const handlePublishClick = async () => {
    if (!formRef.current) return;
    if (!imageFile) {
      toast({ title: 'No Image', description: 'Please go back and select an image.', variant: 'destructive' });
      return;
    }

    const formData = new FormData(formRef.current);
    formData.append('caption', caption);
    formData.append('imageFile', imageFile);
    if(user?.uid) {
        formData.append('userId', user.uid);
    }

    startPublishTransition(async () => {
      const result = await handlePublish(formData);
      if (result.success) {
        toast({
          title: 'Post Saved!',
          description: result.message,
        });
        // Optionally redirect or clear state
        router.push('/dashboard'); 
      } else {
        toast({
          title: 'Publish Failed',
          description: result.message,
          variant: 'destructive',
        });
      }
    });
  };


  if (loading || !user) {
    return <LoadingSpinner message="Loading Configuration..." />;
  }
  
  return (
    <div className="container mx-auto py-8 px-4">
      <Card className="shadow-lg">
        <CardHeader>
            <div className="flex items-center space-x-3">
              <FileText className="w-8 h-8 text-primary" />
              <CardTitle className="text-2xl font-bold text-primary font-dmSans">
                2. Configure & Publish
              </CardTitle>
            </div>
          <CardDescription className="text-md text-muted-foreground pl-12">
            Write your caption, select your platforms, and publish your post.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <Label className="font-semibold text-lg">Content Preview</Label>
            <div className="w-full aspect-square bg-muted/50 border rounded-lg flex items-center justify-center overflow-hidden">
                {imageUrl ? (
                    <Image src={imageUrl} alt="Uploaded design preview" width={500} height={500} className="object-contain w-full h-full" />
                ) : (
                    <div className="text-center text-muted-foreground">
                        <p className="font-semibold">Your uploaded image will be displayed here.</p>
                        <p className="text-sm">Go back to upload an image.</p>
                    </div>
                )}
            </div>
          </div>

          <form ref={formRef} className="space-y-6" onSubmit={(e) => e.preventDefault()}>
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="caption" className="font-semibold text-lg">Caption</Label>
                 <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <Button type="button" variant="outline" size="sm" onClick={handleGenerateCaptions} disabled={isAiPending}>
                       {isAiPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
                       AI Suggest
                    </Button>
                    <DialogContent>
                        <DialogHeader>
                        <DialogTitle className="flex items-center"><Lightbulb className="w-5 h-5 mr-2 text-yellow-400" /> AI Caption Suggestions</DialogTitle>
                        <DialogDescription>
                            Click a suggestion to use it as your caption.
                        </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-3 max-h-[400px] overflow-y-auto p-1">
                            {suggestions.map((s) => (
                                <div key={uuidv4()} onClick={() => handleSelectSuggestion(s)} className="p-3 border rounded-md hover:bg-secondary cursor-pointer transition-colors">
                                    <p className="text-sm text-foreground whitespace-pre-wrap">{s}</p>
                                </div>
                            ))}
                        </div>
                    </DialogContent>
                </Dialog>
              </div>
              <Textarea id="caption" name="caption" placeholder="Write something amazing..." className="mt-2" rows={8} value={caption} onChange={(e) => setCaption(e.target.value)} />
            </div>

            <div>
              <Label className="font-semibold text-lg">Publish to</Label>
              <div className="space-y-3 mt-2">
                {socialPlatforms.map(platform => (
                  <div key={platform.id} className="flex items-center justify-between p-3 border rounded-lg bg-card shadow-sm">
                    <div className="flex items-center space-x-3">
                      {platform.icon}
                      <Label htmlFor={`platform-${platform.id}`} className="font-medium text-sm">
                        {platform.name}
                      </Label>
                    </div>
                    <Checkbox id={`platform-${platform.id}`} name="platforms" value={platform.id} />
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex justify-between items-center">
                <Button variant="outline" onClick={() => router.push('/create/design')}>
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                </Button>
                <Button onClick={handlePublishClick} disabled={isPublishPending}>
                  {isPublishPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 ml-2" />}
                  Publish Now
                </Button>
            </div>

          </form>
        </CardContent>
      </Card>
    </div>
  );
}
