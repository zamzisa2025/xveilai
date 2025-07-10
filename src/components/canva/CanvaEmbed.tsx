
'use client';

import { useEffect, useState } from 'react';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';

interface CanvaEmbedProps {
  onDesignPublish: (designId: string) => void;
}

export default function CanvaEmbed() {
  const [embedUrl, setEmbedUrl] = useState<string | null>(null);
  const [designId, setDesignId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const createDesign = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch('/api/canva', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ designType: 'SocialMedia' }), // Example: default to a square post
        });

        const data = await response.json();

        if (data.success) {
          setEmbedUrl(data.embedUrl);
          setDesignId(data.designId);
        } else {
          throw new Error(data.error || 'Failed to create Canva design.');
        }
      } catch (err) {
        console.error("Error creating Canva design:", err);
        setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      } finally {
        setIsLoading(false);
      }
    };

    createDesign();
  }, []);

  if (isLoading) {
    return <LoadingSpinner message="Loading Canva Editor..." />;
  }

  if (error) {
    return (
      <Alert variant="destructive" className="w-full max-w-lg mx-auto">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Error Loading Editor</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (embedUrl) {
    return (
      <div className="w-full h-full min-h-[70vh] md:min-h-[80vh] flex items-center justify-center">
        <iframe
          src={embedUrl}
          title="Canva Design Editor"
          className="w-full h-full border-2 border-muted-foreground/30 rounded-lg"
          // Allow necessary permissions for Canva editor to function correctly
          allow="fullscreen; clipboard-read; clipboard-write"
        ></iframe>
      </div>
    );
  }

  return null; // Should not be reached if logic is correct
}
