// src/components/canva/CanvaEmbed.tsx
'use client';

import { useEffect, useState } from 'react';
import LoadingSpinner from '@/components/LoadingSpinner';

interface CanvaEmbedProps {
  onSaveAndContinue: (designId: string) => void;
}

export default function CanvaEmbed({ onSaveAndContinue }: CanvaEmbedProps) {
  const [embedUrl, setEmbedUrl] = useState<string | null>(null);
  const [designId, setDesignId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const createDesign = async () => {
      setError('The Canva integration is temporarily unavailable due to a package issue. We are working on a fix.');
      setLoading(false);
    };

    createDesign();
  }, []);

  if (loading) {
    return <LoadingSpinner message="Initializing Canva Editor..." />;
  }

  if (error) {
    return (
      <div className="w-full h-full bg-destructive/10 border-2 border-dashed border-destructive/50 rounded-lg flex items-center justify-center p-4">
        <div className="text-center text-destructive">
          <h3 className="text-lg font-semibold">Editor Unavailable</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  // This part will not be reached in the current state
  if (embedUrl) {
    return (
      <iframe
        src={embedUrl}
        title="Canva Design Editor"
        className="w-full h-full border-0"
        allowFullScreen
      />
    );
  }

  return null;
}
