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
      try {
        const response = await fetch('/api/canva', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ designType: 'SocialMediaPost' }), // Defaulting to square post
        });

        const data = await response.json();

        if (data.success) {
          setEmbedUrl(data.embedUrl);
          setDesignId(data.designId);
        } else {
          setError(data.error || 'An unknown error occurred while creating the design.');
        }
      } catch (err) {
        console.error("Failed to fetch from Canva API route:", err);
        setError('Failed to connect to the server to create a design.');
      } finally {
        setLoading(false);
      }
    };

    createDesign();
  }, []);

  // Handling the message from the Canva iFrame when the design is "completed" (closed)
  useEffect(() => {
    const handleCanvaMessage = (event: MessageEvent) => {
      if (event.origin !== 'https://www.canva.com') {
        return;
      }
      
      const { type, data } = event.data;

      if (type === 'COMPLETION' && data.status === 'SUCCESS' && designId) {
        console.log(`[CanvaEmbed] Canva design process completed for designId: ${designId}. Triggering save and continue.`);
        onSaveAndContinue(designId);
      }
    };

    window.addEventListener('message', handleCanvaMessage);
    return () => {
      window.removeEventListener('message', handleCanvaMessage);
    };
  }, [designId, onSaveAndContinue]);


  if (loading) {
    return <LoadingSpinner message="Initializing Canva Editor..." />;
  }

  if (error) {
    return (
      <div className="w-full h-full bg-destructive/10 border-2 border-dashed border-destructive/50 rounded-lg flex items-center justify-center p-4">
        <div className="text-center text-destructive">
          <h3 className="text-lg font-semibold">Error Loading Editor</h3>
          <p>{error}</p>
          <p className="text-xs mt-2">Please ensure the `CANVA_API_KEY` is correctly set in your .env file and the server is running.</p>
        </div>
      </div>
    );
  }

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

  return null; // Should not happen if loading/error states are handled
}