
/**
 * @fileOverview Handles the OAuth callback from TikTok.
 * After a user authorizes the application on TikTok, TikTok redirects
 * them back to this endpoint with an authorization code.
 * This route is responsible for exchanging that code for an access token.
 */

import { type NextRequest, NextResponse } from 'next/server';

/**
 * Handles the GET request for the TikTok OAuth callback.
 * TikTok typically redirects here with an authorization code in the query parameters.
 * @param request The incoming NextRequest object.
 * @returns A NextResponse object.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state'); // It's good practice to check the state parameter for CSRF protection

  console.log('[TikTok Callback] Received GET request.');
  console.log('[TikTok Callback] Authorization Code:', code);
  console.log('[TikTok Callback] State:', state);

  if (!code) {
    console.error('[TikTok Callback] Error: Authorization code is missing.');
    return NextResponse.json(
      { success: false, error: 'Authorization code is missing from TikTok callback.' },
      { status: 400 }
    );
  }

  // TODO: Implement the logic to exchange the authorization code for an access token.
  // 1. Verify the 'state' parameter to prevent CSRF attacks.
  // 2. Make a POST request to TikTok's token endpoint with the code, client_id, client_secret, and redirect_uri.
  // 3. Handle the response: store the access token, refresh token, user info, etc.
  // 4. Create or update the user session in your application.
  // 5. Redirect the user to a relevant page (e.g., their dashboard or a success page).

  // Placeholder response
  return NextResponse.json({
    success: true,
    message: 'TikTok OAuth callback received. Code exchange not yet implemented.',
    code: code,
    state: state,
  });
}

// You might also need a POST handler if TikTok ever uses POST for callbacks,
// or if you have other interactions with this endpoint. For now, GET is typical for OAuth callbacks.
// export async function POST(request: NextRequest) {
//   console.log('[TikTok Callback] Received POST request.');
//   // Handle POST request if needed
//   return NextResponse.json({ success: true, message: 'TikTok callback POST received.' });
// }
