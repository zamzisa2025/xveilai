
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Palette, ArrowRight, UploadCloud, ExternalLink, FileImage, ArrowLeft } from 'lucide-react';
import { useImageStore } from '@/store/imageStore';


export default function DesignPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const { setImage, clearImage } = useImageStore();


  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    // Clear any previous image when mounting this page
    clearImage();
  }, [clearImage]);

  if (loading || !user) {
    return <LoadingSpinner message="Loading Design Step..." />;
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      const localUrl = URL.createObjectURL(file);
      setImage(localUrl, file); // Store both the URL for preview and the file for upload
      console.log(`File selected: ${file.name}`);
    }
  };

  const handleContinue = () => {
    if (uploadedFile) {
        console.log("Proceeding to configure page...");
        router.push('/create/configure');
    }
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex items-center space-x-3">
            <Palette className="w-8 h-8 text-primary" />
            <CardTitle className="text-2xl font-bold text-primary font-dmSans">
              1. Create & Upload Your Design
            </CardTitle>
          </div>
          <CardDescription className="text-md text-muted-foreground pl-12">
            First, create your design on Canva. Then, download it and upload it here to continue.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
            <div className="p-6 bg-secondary/30 rounded-lg text-center">
                 <h3 className="text-lg font-semibold text-primary mb-2">Create on Canva</h3>
                 <p className="text-muted-foreground mb-4">Click the button below to open Canva in a new tab and create your masterpiece.</p>
                 <Button asChild>
                    <a href="https://canva.com" target="_blank" rel="noopener noreferrer">
                        Open Canva <ExternalLink className="w-4 h-4 ml-2" />
                    </a>
                 </Button>
            </div>

            <div className="p-6 border-2 border-dashed rounded-lg text-center">
                <UploadCloud className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold text-primary mb-2">Upload Your Finished Design</h3>
                <p className="text-muted-foreground mb-4">Once you've downloaded your design from Canva, upload the file here.</p>
                <input
                    type="file"
                    id="file-upload"
                    className="hidden"
                    onChange={handleFileChange}
                    accept="image/png, image/jpeg, image/gif"
                />
                <Button asChild variant="outline">
                    <label htmlFor="file-upload" className="cursor-pointer">
                        {uploadedFile ? "Change File" : "Select File"}
                    </label>
                </Button>
                 {uploadedFile && (
                    <div className="mt-4 flex items-center justify-center text-sm text-green-600">
                        <FileImage className="w-4 h-4 mr-2" />
                        <span>{uploadedFile.name} selected and ready.</span>
                    </div>
                 )}
            </div>

            <div className="flex justify-between items-center">
                <Button variant="outline" onClick={() => router.push('/dashboard')}>
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                </Button>
                <Button onClick={handleContinue} disabled={!uploadedFile}>
                    Save & Continue <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
