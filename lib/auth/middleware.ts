/**
 * Authentication Middleware
 * Protects API routes and validates JWT tokens
 */

import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, extractTokenFromHeader, JWTPayload } from './jwt';
import { APIResponse } from '@/lib/types';

export interface AuthenticatedRequest extends NextRequest {
  user?: JWTPayload;
}

/**
 * Middleware to require authentication
 */
export function requireAuth(
  handler: (request: AuthenticatedRequest) => Promise<NextResponse>
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    // Extract token from Authorization header
    const authHeader = request.headers.get('authorization');
    const token = extractTokenFromHeader(authHeader);

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'No authentication token provided',
            suggestion: 'Include a valid JWT token in the Authorization header',
            timestamp: new Date().toISOString(),
            requestId: `req_${Date.now()}`,
          },
        } as APIResponse,
        { status: 401 }
      );
    }

    // Verify token
    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_TOKEN',
            message: 'Invalid or expired token',
            suggestion: 'Login again to get a new token',
            timestamp: new Date().toISOString(),
            requestId: `req_${Date.now()}`,
          },
        } as APIResponse,
        { status: 401 }
      );
    }

    // Attach user to request
    const authenticatedRequest = request as AuthenticatedRequest;
    authenticatedRequest.user = payload;

    // Call the handler
    return handler(authenticatedRequest);
  };
}

/**
 * Middleware to optionally authenticate (doesn't fail if no token)
 */
export function optionalAuth(
  handler: (request: AuthenticatedRequest) => Promise<NextResponse>
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    // Extract token from Authorization header
    const authHeader = request.headers.get('authorization');
    const token = extractTokenFromHeader(authHeader);

    if (token) {
      // Verify token if provided
      const payload = verifyToken(token);
      if (payload) {
        const authenticatedRequest = request as AuthenticatedRequest;
        authenticatedRequest.user = payload;
      }
    }

    // Call the handler regardless of authentication
    return handler(request as AuthenticatedRequest);
  };
}

/**
 * Extract user from request (for use in route handlers)
 */
export function getUserFromRequest(request: NextRequest): JWTPayload | null {
  const authHeader = request.headers.get('authorization');
  const token = extractTokenFromHeader(authHeader);

  if (!token) {
    return null;
  }

  return verifyToken(token);
}
