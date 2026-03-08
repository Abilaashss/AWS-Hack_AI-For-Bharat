/**
 * Error Handling Utilities
 */

import { APIError } from '@/lib/types';

export class AppError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number = 500,
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function createAPIError(
  code: string,
  message: string,
  details?: any,
  suggestion?: string
): APIError {
  return {
    code,
    message,
    details,
    suggestion,
    timestamp: new Date().toISOString(),
    requestId: generateRequestId(),
  };
}

export function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function handleAPIError(error: unknown): APIError {
  if (error instanceof AppError) {
    return createAPIError(error.code, error.message, error.details);
  }

  if (error instanceof Error) {
    return createAPIError('INTERNAL_ERROR', error.message);
  }

  return createAPIError('UNKNOWN_ERROR', 'An unknown error occurred');
}
