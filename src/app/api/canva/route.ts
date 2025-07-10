// src/app/api/canva/route.ts

import { NextResponse, type NextRequest } from 'next/server';
import { CanvaClient } from '@canva/connect-api';

// This is a server-side route handler. It will be used as a Firebase Cloud Function.
// It securely handles the Canva API key and creates a design session.

export async function POST(request: NextRequest) {
  const canvaApiKey = process.env.CANVA_API_KEY;

  if (!canvaApiKey) {
    console.error('[Canva API Route] Error: CANVA_API_KEY is not defined in environment variables.');
    return NextResponse.json(
      { success: false, error: 'Canva API is not configured on the server. Please provide a valid API key.' },
      { status: 500 }
    );
  }

  const { designType = 'SocialMediaPost' } = await request.json();

  try {
    const canvaClient = new CanvaClient({
      apiKey: canvaApiKey,
    });

    console.log(`[Canva API Route] Creating Canva design with type: ${designType}`);

    const response = await canvaClient.createDesign({
      design: {
        type: designType as any, // 'any' is used here as the SDK might have a strict set of types
      },
      onComplete: {
        // This is a placeholder for where we will eventually handle the export
        // For now, we just close the editor.
        // In the future, this will trigger another function to export and save the image.
        type: 'CLOSE',
      },
    });

    console.log('[Canva API Route] Successfully created Canva design session.');
    
    return NextResponse.json({
      success: true,
      designId: response.designId,
      embedUrl: response.embedUrl,
    });

  } catch (error) {
    console.error('[Canva API Route] An unexpected error occurred:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return NextResponse.json(
      { success: false, error: `Failed to create Canva design: ${errorMessage}` },
      { status: 500 }
    );
  }
}