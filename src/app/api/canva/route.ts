
import { type NextRequest, NextResponse } from 'next/server';

// This is a placeholder for your real Canva API Key.
// In a production environment, this should be stored securely as an environment variable.
const CANVA_API_KEY = process.env.CANVA_API_KEY || 'YOUR_CANVA_API_KEY_PLACEHOLDER';

/**
 * Creates a new Canva design and returns an embeddable URL for the editor.
 * This function acts as a secure proxy to the Canva API.
 */
export async function POST(request: NextRequest) {
  console.log('[Canva API Route] Received request to create design.');

  if (CANVA_API_KEY === 'YOUR_CANVA_API_KEY_PLACEHOLDER') {
    console.error('[Canva API Route] Canva API Key is not configured.');
    return NextResponse.json({ 
      success: false, 
      error: 'Canva API is not configured on the server. Please provide a valid API key.' 
    }, { status: 500 });
  }

  try {
    const body = await request.json();
    const { designType = 'SocialMedia', brandKitId, designId } = body; // Allow optional designId for re-editing
    
    console.log(`[Canva API Route] Creating design with type: ${designType}`);

    const canvaApiUrl = 'https://api.canva.com/v1/designs';
    
    const response = await fetch(canvaApiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${CANVA_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        // The "type" parameter tells Canva what kind of canvas to create.
        // Examples: "SocialMedia", "Presentation", "Logo", "Poster"
        type: designType, 
        // You could extend this to use brand kits or specific templates
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error(`[Canva API Route] Canva API error: ${response.status} ${response.statusText}`, errorBody);
      throw new Error(`Failed to create Canva design. Status: ${response.status}`);
    }

    const data = await response.json();

    if (data && data.design && data.design.id && data.design.links.embed) {
       console.log(`[Canva API Route] Successfully created design ID: ${data.design.id}`);
       return NextResponse.json({
        success: true,
        designId: data.design.id,
        embedUrl: data.design.links.embed,
      });
    } else {
      console.error("[Canva API Route] Invalid response structure from Canva", data);
      throw new Error('Invalid response structure from Canva API.');
    }

  } catch (error) {
    console.error('[Canva API Route] An unexpected error occurred:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown server error occurred.';
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}
