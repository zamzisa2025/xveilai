// src/app/api/canva/route.ts
// This route is temporarily disabled due to package resolution issues.
// We will re-implement this once the correct Canva package is identified and available.

import { NextResponse, type NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  console.error('[Canva API Route] This endpoint is temporarily disabled.');
  return NextResponse.json(
    { 
      success: false, 
      error: 'The Canva integration is temporarily unavailable. Please contact support.' 
    },
    { status: 503 } // 503 Service Unavailable
  );
}
