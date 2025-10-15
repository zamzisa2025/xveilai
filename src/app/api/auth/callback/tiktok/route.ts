
/**
 * @fileOverview Handles the OAuth callback from TikTok.
 * After a user authorizes the application on TikTok, TikTok redirects
 * them back to this endpoint with an authorization code.
 * This route is responsible for exchanging that code for an access token
 * and saving the token to Firestore.
 */

import { type NextRequest, NextResponse } from 'next/server';
import { tiktokConfig } from '@/lib/firebase/config';
import { db } from '@/lib/firebase/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

/**
 * Handles the GET request for the TikTok OAuth callback.
 * @param request The incoming NextRequest object.
 * @returns A NextResponse object.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state'); // Should contain uid=...

  console.log('[TikTok Callback] Received authorization code:', code);
  console.log('[TikTok Callback] Received state:', state);

  if (!code) {
    return NextResponse.json(
      { success: false, error: 'Authorization code is missing.' },
      { status: 400 }
    );
  }
  
  if (!state || !state.startsWith('uid=')) {
    return NextResponse.json(
      { success: false, error: 'Invalid or missing state parameter. Cannot identify user.' },
      { status: 400 }
    );
  }

  const userId = state.split('=')[1];
  if (!userId) {
     return NextResponse.json(
      { success: false, error: 'User ID could not be parsed from state.' },
      { status: 400 }
    );
  }
  console.log(`[TikTok Callback] Identified User ID: ${userId}`);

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
        redirect_uri: `https://xveil.ai/api/auth/callback/tiktok`, // Must be exactly the same
      }),
    });

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok) {
        console.error('[TikTok Callback] Error fetching access token:', tokenData);
        const redirectUrl = new URL('/analytics-dashboard', request.url);
        redirectUrl.searchParams.set('tiktok_status', 'error');
        redirectUrl.searchParams.set('error_message', tokenData.error_description || 'Failed to fetch access token from TikTok.');
        return NextResponse.redirect(redirectUrl);
    }
    
    console.log('[TikTok Callback] Access Token received:', tokenData);
    
    // Save the token data to Firestore
    if (!db) {
       console.error("[TikTok Callback] Firestore is not initialized. Cannot save connection.");
       throw new Error("Database service is unavailable. Cannot save connection.");
    }
    const connectionRef = doc(db, 'userConnections', userId, 'tiktok', tokenData.open_id);
    await setDoc(connectionRef, {
      userId: userId,
      platform: 'tiktok',
      open_id: tokenData.open_id,
      union_id: tokenData.union_id,
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token,
      expiresIn: tokenData.expires_in,
      refreshExpiresIn: tokenData.refresh_expires_in,
      tokenType: tokenData.token_type,
      scope: tokenData.scope,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }, { merge: true });

    console.log(`[TikTok Callback] TikTok connection details saved for UID: ${userId}`);
    
    // Use the access token to fetch user information for the redirect message
    const userResponse = await fetch('https://open.tiktokapis.com/v2/user/info/?fields=open_id,union_id,avatar_url,display_name', {
        headers: {
            'Authorization': `Bearer ${tokenData.access_token}`,
        },
    });

    const userData = await userResponse.json();

    if (!userResponse.ok) {
        console.error('[TikTok Callback] Error fetching user info:', userData);
        // Even if this fails, the token is saved, so it's a soft error. Redirect with a generic success.
        const redirectUrl = new URL('/analytics-dashboard', request.url);
        redirectUrl.searchParams.set('tiktok_status', 'success');
        redirectUrl.searchParams.set('display_name', 'your account'); // Fallback display name
        return NextResponse.redirect(redirectUrl);
    }

    console.log('[TikTok Callback] User Info received:', userData);
    
    const redirectUrl = new URL('/analytics-dashboard', request.url);
    redirectUrl.searchParams.set('tiktok_status', 'success');
    redirectUrl.searchParams.set('display_name', userData.data.user.display_name);

    return NextResponse.redirect(redirectUrl);

  } catch (error) {
    console.error('[TikTok Callback] An unexpected error occurred:', error);
    const redirectUrl = new URL('/analytics-dashboard', request.url);
    redirectUrl.searchParams.set('tiktok_status', 'error');
    redirectUrl.searchParams.set('error_message', (error instanceof Error) ? error.message : 'An unexpected server error occurred during authentication.');
    return NextResponse.redirect(redirectUrl);
  }
}
