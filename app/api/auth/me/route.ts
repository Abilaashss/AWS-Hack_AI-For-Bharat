/**
 * GET /api/auth/me
 * Get current user information
 */

import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/lib/auth/service';
import { verifyToken, extractTokenFromHeader } from '@/lib/auth/jwt';
import { handleAPIError } from '@/lib/utils/errors';
import { APIResponse } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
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
            timestamp: new Date().toISOString(),
            requestId: `req_${Date.now()}`,
          },
        } as APIResponse,
        { status: 401 }
      );
    }

    // Get user information
    const user = await authService.getUserById(payload.userId);

    return NextResponse.json(
      {
        success: true,
        data: user,
      } as APIResponse,
      { status: 200 }
    );
  } catch (error: any) {
    const apiError = handleAPIError(error);
    return NextResponse.json(
      {
        success: false,
        error: apiError,
      } as APIResponse,
      { status: error.statusCode || 500 }
    );
  }
}
