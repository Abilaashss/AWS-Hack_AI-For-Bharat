/**
 * POST /api/auth/register
 * Register a new user
 */

import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/lib/auth/service';
import { handleAPIError } from '@/lib/utils/errors';
import { APIResponse } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, username, firstName, lastName } = body;

    // Validate required fields
    if (!email || !password || !username) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'MISSING_FIELDS',
            message: 'Email, password, and username are required',
            timestamp: new Date().toISOString(),
            requestId: `req_${Date.now()}`,
          },
        } as APIResponse,
        { status: 400 }
      );
    }

    // Register user
    const result = await authService.register({
      email,
      password,
      username,
      firstName,
      lastName,
    });

    return NextResponse.json(
      {
        success: true,
        data: result,
      } as APIResponse,
      { status: 201 }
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
