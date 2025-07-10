// src/components/canva/CanvaEmbed.tsx
// This component is temporarily disabled due to issues with the official Canva package.
// A simpler upload-based workflow is being used instead.

'use client';

import { useEffect, useState } from 'react';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function CanvaEmbed() {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError('The direct Canva Embed is temporarily disabled. Please use the upload workflow on the design page.');
  }, []);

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

  return <LoadingSpinner message="Initializing Editor..." />;
}
