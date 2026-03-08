/**
 * OAuth Integration
 * Handles OAuth authentication with external providers
 * Note: This is a basic implementation. For production, consider using NextAuth.js
 */

import { env } from '@/lib/config/env';
import { userModel } from '@/lib/db/models';
import { generateToken, JWTPayload } from './jwt';
import { AppError } from '@/lib/utils/errors';

export interface OAuthProvider {
  name: 'google' | 'github';
  clientId: string;
  clientSecret: string;
  authorizationUrl: string;
  tokenUrl: string;
  userInfoUrl: string;
}

/**
 * OAuth provider configurations
 */
export const oauthProviders: Record<string, OAuthProvider> = {
  google: {
    name: 'google',
    clientId: env.googleClientId,
    clientSecret: env.googleClientSecret,
    authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    userInfoUrl: 'https://www.googleapis.com/oauth2/v2/userinfo',
  },
  github: {
    name: 'github',
    clientId: env.githubClientId,
    clientSecret: env.githubClientSecret,
    authorizationUrl: 'https://github.com/login/oauth/authorize',
    tokenUrl: 'https://github.com/login/oauth/access_token',
    userInfoUrl: 'https://api.github.com/user',
  },
};

/**
 * Generate OAuth authorization URL
 */
export function getAuthorizationUrl(
  provider: 'google' | 'github',
  redirectUri: string,
  state: string
): string {
  const config = oauthProviders[provider];

  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: provider === 'google' ? 'email profile' : 'user:email',
    state,
  });

  return `${config.authorizationUrl}?${params.toString()}`;
}

/**
 * Exchange authorization code for access token
 */
export async function exchangeCodeForToken(
  provider: 'google' | 'github',
  code: string,
  redirectUri: string
): Promise<string> {
  const config = oauthProviders[provider];

  const response = await fetch(config.tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      code,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
  });

  if (!response.ok) {
    throw new AppError('OAUTH_ERROR', 'Failed to exchange code for token', 500);
  }

  const data = await response.json();
  return data.access_token;
}

/**
 * Get user info from OAuth provider
 */
export async function getUserInfo(
  provider: 'google' | 'github',
  accessToken: string
): Promise<{ email: string; name?: string; avatar?: string }> {
  const config = oauthProviders[provider];

  const response = await fetch(config.userInfoUrl, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new AppError('OAUTH_ERROR', 'Failed to get user info', 500);
  }

  const data = await response.json();

  if (provider === 'google') {
    return {
      email: data.email,
      name: data.name,
      avatar: data.picture,
    };
  } else {
    // GitHub
    return {
      email: data.email,
      name: data.name,
      avatar: data.avatar_url,
    };
  }
}

/**
 * Handle OAuth callback and create/login user
 */
export async function handleOAuthCallback(
  provider: 'google' | 'github',
  code: string,
  redirectUri: string
) {
  // Exchange code for access token
  const accessToken = await exchangeCodeForToken(provider, code, redirectUri);

  // Get user info
  const userInfo = await getUserInfo(provider, accessToken);

  if (!userInfo.email) {
    throw new AppError('OAUTH_ERROR', 'Email not provided by OAuth provider', 400);
  }

  // Check if user exists
  let user = await userModel.findByEmail(userInfo.email);

  if (!user) {
    // Create new user
    const username = userInfo.email.split('@')[0] + Math.random().toString(36).substr(2, 4);
    user = await userModel.create({
      email: userInfo.email,
      password: Math.random().toString(36), // Random password for OAuth users
      username,
      firstName: userInfo.name?.split(' ')[0],
      lastName: userInfo.name?.split(' ').slice(1).join(' '),
    });

    // Update avatar if provided
    if (userInfo.avatar) {
      await userModel.updateProfile(user.id, { avatar: userInfo.avatar });
    }
  }

  // Generate JWT token
  const tokenPayload: JWTPayload = {
    userId: user.id,
    email: user.email,
    username: user.username,
  };

  const token = generateToken(tokenPayload);

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      profile: user.profile,
    },
  };
}
