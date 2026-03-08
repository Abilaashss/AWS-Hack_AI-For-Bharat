/**
 * Rate Limiter
 * Implements rate limiting using in-memory storage (for development)
 * For production, use Redis-based rate limiting
 */

import { env } from '@/lib/config/env';
import { AppError } from '@/lib/utils/errors';

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

// In-memory storage for rate limiting
// In production, replace with Redis
const rateLimitStore = new Map<string, RateLimitEntry>();

export interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

export const defaultRateLimitConfig: RateLimitConfig = {
  maxRequests: env.rateLimitRequests,
  windowMs: env.rateLimitWindow * 1000, // Convert seconds to milliseconds
};

/**
 * Check rate limit for a key (usually user ID or IP)
 */
export function checkRateLimit(
  key: string,
  config: RateLimitConfig = defaultRateLimitConfig
): {
  allowed: boolean;
  remaining: number;
  resetAt: number;
} {
  const now = Date.now();
  const entry = rateLimitStore.get(key);

  // No entry or expired entry
  if (!entry || entry.resetAt < now) {
    const resetAt = now + config.windowMs;
    rateLimitStore.set(key, { count: 1, resetAt });

    return {
      allowed: true,
      remaining: config.maxRequests - 1,
      resetAt,
    };
  }

  // Increment count
  entry.count++;

  // Check if limit exceeded
  if (entry.count > config.maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: entry.resetAt,
    };
  }

  return {
    allowed: true,
    remaining: config.maxRequests - entry.count,
    resetAt: entry.resetAt,
  };
}

/**
 * Rate limit middleware
 */
export function rateLimit(
  getKey: (request: Request) => string,
  config: RateLimitConfig = defaultRateLimitConfig
) {
  return (handler: (request: Request) => Promise<Response>) => {
    return async (request: Request): Promise<Response> => {
      const key = getKey(request);
      const result = checkRateLimit(key, config);

      // Add rate limit headers to response
      const headers = {
        'X-RateLimit-Limit': config.maxRequests.toString(),
        'X-RateLimit-Remaining': result.remaining.toString(),
        'X-RateLimit-Reset': new Date(result.resetAt).toISOString(),
      };

      if (!result.allowed) {
        const retryAfter = Math.ceil((result.resetAt - Date.now()) / 1000);

        return new Response(
          JSON.stringify({
            success: false,
            error: {
              code: 'RATE_LIMIT_EXCEEDED',
              message: 'Too many requests. Please try again later.',
              suggestion: `Retry after ${retryAfter} seconds`,
              timestamp: new Date().toISOString(),
              requestId: `req_${Date.now()}`,
            },
          }),
          {
            status: 429,
            headers: {
              ...headers,
              'Content-Type': 'application/json',
              'Retry-After': retryAfter.toString(),
            },
          }
        );
      }

      // Call handler and add rate limit headers
      const response = await handler(request);

      // Add rate limit headers to successful response
      Object.entries(headers).forEach(([key, value]) => {
        response.headers.set(key, value);
      });

      return response;
    };
  };
}

/**
 * Get rate limit key from user ID
 */
export function getUserRateLimitKey(userId: string): string {
  return `user:${userId}`;
}

/**
 * Get rate limit key from IP address
 */
export function getIPRateLimitKey(request: Request): string {
  // Try to get real IP from headers (for proxies/load balancers)
  const forwarded = request.headers.get('x-forwarded-for');
  const realIP = request.headers.get('x-real-ip');

  const ip = forwarded?.split(',')[0] || realIP || 'unknown';
  return `ip:${ip}`;
}

/**
 * Clear rate limit for a key (useful for testing)
 */
export function clearRateLimit(key: string): void {
  rateLimitStore.delete(key);
}

/**
 * Clear all rate limits (useful for testing)
 */
export function clearAllRateLimits(): void {
  rateLimitStore.clear();
}

/**
 * Get current rate limit status for a key
 */
export function getRateLimitStatus(
  key: string,
  config: RateLimitConfig = defaultRateLimitConfig
): {
  count: number;
  remaining: number;
  resetAt: number;
} | null {
  const entry = rateLimitStore.get(key);

  if (!entry) {
    return null;
  }

  const now = Date.now();

  // Entry expired
  if (entry.resetAt < now) {
    rateLimitStore.delete(key);
    return null;
  }

  return {
    count: entry.count,
    remaining: Math.max(0, config.maxRequests - entry.count),
    resetAt: entry.resetAt,
  };
}

/**
 * Clean up expired entries (run periodically)
 */
export function cleanupExpiredEntries(): void {
  const now = Date.now();

  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.resetAt < now) {
      rateLimitStore.delete(key);
    }
  }
}

// Run cleanup every minute
if (typeof setInterval !== 'undefined') {
  setInterval(cleanupExpiredEntries, 60000);
}
