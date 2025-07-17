
/**
 * @fileOverview Handles the OAuth callback from TikTok.
 * After a user authorizes the application on TikTok, TikTok redirects
 * them back to this endpoint with an authorization code.
 * This route is responsible for exchanging that code for an access token.
 */

import { type NextRequest, NextResponse } from 'next/server';
import { tiktokConfig } from '@/lib/firebase/config';

/**
 * Handles the GET request for the TikTok OAuth callback.
 * @param request The incoming NextRequest object.
 * @returns A NextResponse object.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state'); // You should verify this state against one stored in the user's session.

  console.log('[TikTok Callback] Received authorization code:', code);

  if (!code) {
    return NextResponse.json(
      { success: false, error: 'Authorization code is missing.' },
      { status: 400 }
    );
  }
  
  // Verify the state parameter here to prevent CSRF attacks. (Implementation depends on session management)

  const { clientKey, clientSecret } = tiktokConfig;

  if (!clientKey || !clientSecret) {
     return NextResponse.json(
      { success: false, error: 'TikTok app credentials are not configured on the server.' },
      { status: 500 }
    );
  }
  
  try {
    // Exchange the authorization code for an access token
    const tokenResponse = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_key: clientKey,
        client_secret: clientSecret,
        code: code,
        grant_type: 'authorization_code',
        redirect_uri: `https://xveilai.com/api/auth/callback/tiktok`, // Must be exactly the same
      }),
    });

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok) {
        console.error('[TikTok Callback] Error fetching access token:', tokenData);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch access token from TikTok.', details: tokenData },
            { status: 500 }
        );
    }
    
    console.log('[TikTok Callback] Access Token received:', tokenData);
    const accessToken = tokenData.access_token;
    
    // Use the access token to fetch user information
    const userResponse = await fetch('https://open.tiktokapis.com/v2/user/info/?fields=open_id,union_id,avatar_url,display_name', {
        headers: {
            'Authorization': `Bearer ${accessToken}`,
        },
    });

    const userData = await userResponse.json();

    if (!userResponse.ok) {
        console.error('[TikTok Callback] Error fetching user info:', userData);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch user info from TikTok.', details: userData },
            { status: 500 }
        );
    }

    console.log('[TikTok Callback] User Info received:', userData);
    
    // TODO: In a real app, you would now:
    // 1. Find or create a user in your own database based on `userData.data.user.union_id`.
    // 2. Create a session for this user (e.g., using JWTs or another session mechanism).
    // 3. Store the access_token and refresh_token securely, associated with the user's account.
    // 4. Redirect them to the dashboard.

    // For demonstration, redirecting to dashboard with a success message.
    const redirectUrl = new URL('/analytics-dashboard', request.url);
    redirectUrl.searchParams.set('tiktok_status', 'success');
    redirectUrl.searchParams.set('display_name', userData.data.user.display_name);

    return NextResponse.redirect(redirectUrl);

  } catch (error) {
    console.error('[TikTok Callback] An unexpected error occurred:', error);
    const redirectUrl = new URL('/analytics-dashboard', request.url);
    redirectUrl.searchParams.set('tiktok_status', 'error');
    redirectUrl.searchParams.set('error_message', 'An unexpected error occurred during authentication.');
    return NextResponse.redirect(redirectUrl);
  }
}
