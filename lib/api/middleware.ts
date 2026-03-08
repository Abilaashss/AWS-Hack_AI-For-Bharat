/**
 * API Gateway Middleware
 * Handles request logging, error handling, and response formatting
 */

import { NextRequest, NextResponse } from 'next/server';
import { APIResponse, APIError } from '@/lib/types';
import { handleAPIError, generateRequestId } from '@/lib/utils/errors';

/**
 * API request logger
 */
export function logRequest(request: NextRequest, requestId: string) {
  const { method, url } = request;
  const timestamp = new Date().toISOString();

  console.log(`[${timestamp}] ${requestId} ${method} ${url}`);
}

/**
 * API response logger
 */
export function logResponse(
  request: NextRequest,
  response: NextResponse,
  requestId: string,
  duration: number
) {
  const { method, url } = request;
  const { status } = response;
  const timestamp = new Date().toISOString();

  console.log(
    `[${timestamp}] ${requestId} ${method} ${url} ${status} ${duration}ms`
  );
}

/**
 * Wrap API handler with logging and error handling
 */
export function withAPIMiddleware(
  handler: (request: NextRequest) => Promise<NextResponse>
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    const requestId = generateRequestId();
    const startTime = Date.now();

    try {
      // Log request
      logRequest(request, requestId);

      // Call handler
      const response = await handler(request);

      // Log response
      const duration = Date.now() - startTime;
      logResponse(request, response, requestId, duration);

      // Add request ID to response headers
      response.headers.set('X-Request-ID', requestId);

      return response;
    } catch (error: any) {
      // Log error
      console.error(`[${requestId}] Error:`, error);

      // Handle error
      const apiError = handleAPIError(error);
      apiError.requestId = requestId;

      const duration = Date.now() - startTime;
      console.log(
        `[${new Date().toISOString()}] ${requestId} ${request.method} ${request.url
        } ${error.statusCode || 500} ${duration}ms`
      );

      return NextResponse.json(
        {
          success: false,
          error: apiError,
        } as APIResponse,
        {
          status: error.statusCode || 500,
          headers: {
            'X-Request-ID': requestId,
          },
        }
      );
    }
  };
}

import { verifyToken, extractTokenFromHeader, JWTPayload } from '@/lib/auth/jwt';

/**
 * Verify Authorization header and return the user payload
 */
export async function verifyAuth(request: NextRequest): Promise<(JWTPayload & { id: string }) | null> {
  const authHeader = request.headers.get('authorization');
  const token = extractTokenFromHeader(authHeader);

  if (!token) return null;

  const decoded = verifyToken(token);
  if (!decoded) return null;

  // Polyfill `id` to map to `userId` for compatibility with our Dynamo logic
  return { ...decoded, id: decoded.userId };
}

/**
 * Create success response
 */
export function createSuccessResponse<T>(
  data: T,
  status: number = 200
): NextResponse {
  return NextResponse.json(
    {
      success: true,
      data,
    } as APIResponse<T>,
    { status }
  );
}

/**
 * Create error response
 */
export function createErrorResponse(
  code: string,
  message: string,
  status: number = 500,
  details?: any,
  suggestion?: string
): NextResponse {
  const error: APIError = {
    code,
    message,
    details,
    suggestion,
    timestamp: new Date().toISOString(),
    requestId: generateRequestId(),
  };

  return NextResponse.json(
    {
      success: false,
      error,
    } as APIResponse,
    { status }
  );
}

/**
 * Validate request body
 */
export async function validateRequestBody<T>(
  request: NextRequest,
  requiredFields: string[]
): Promise<{ valid: boolean; data?: T; error?: NextResponse }> {
  try {
    const body = await request.json();

    // Check required fields
    const missingFields = requiredFields.filter((field) => !body[field]);

    if (missingFields.length > 0) {
      return {
        valid: false,
        error: createErrorResponse(
          'MISSING_FIELDS',
          `Missing required fields: ${missingFields.join(', ')}`,
          400
        ),
      };
    }

    return {
      valid: true,
      data: body as T,
    };
  } catch (error) {
    return {
      valid: false,
      error: createErrorResponse('INVALID_JSON', 'Invalid JSON in request body', 400),
    };
  }
}

/**
 * CORS middleware
 */
export function withCORS(response: NextResponse): NextResponse {
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  return response;
}

/**
 * Handle OPTIONS request for CORS
 */
export function handleOptions(): NextResponse {
  const response = new NextResponse(null, { status: 204 });
  return withCORS(response);
}
