
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { FileText, Send, Facebook, Instagram, Music, Cloud, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useImageStore } from '@/store/imageStore';
import Image from 'next/image';


const socialPlatforms = [
  { id: 'facebook', name: 'Facebook', icon: <Facebook className="w-5 h-5 text-blue-600" /> },
  { id: 'instagram', name: 'Instagram', icon: <Instagram className="w-5 h-5 text-pink-500" /> },
  { id: 'tiktok', name: 'TikTok', icon: <Music className="w-5 h-5 text-black" /> },
  { id: 'bluesky', name: 'Bluesky', icon: <Cloud className="w-5 h-5 text-sky-400" /> },
];

export default function ConfigurePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { imageUrl } = useImageStore();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
    // If user lands here without an image, send them back to start
    if (!loading && !imageUrl) {
        router.push('/create/design');
    }
  }, [user, loading, router, imageUrl]);

  if (loading || !user) {
    return <LoadingSpinner message="Loading Configuration..." />;
  }
  
  const handlePublish = () => {
    // In the future, this will trigger the Cloud Function to publish the post.
    console.log('Simulating publish...');
    // On success, you might redirect to a success page or the dashboard.
    alert("This would trigger the publishing process!");
  };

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
          {/* Left Column: Preview */}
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

          {/* Right Column: Configuration */}
          <div className="space-y-6">
            <div>
              <Label htmlFor="caption" className="font-semibold text-lg">Caption</Label>
              <Textarea id="caption" placeholder="Write something amazing..." className="mt-2" rows={8} />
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
                    <Checkbox id={`platform-${platform.id}`} />
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex justify-between items-center">
                <Button variant="outline" onClick={() => router.push('/create/design')}>
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                </Button>
                <Button onClick={handlePublish}>
                  Publish Now <Send className="w-4 h-4 ml-2" />
                </Button>
            </div>

          </div>
        </CardContent>
      </Card>
    </div>
  );
}
