import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import { createSuccessResponse, createErrorResponse } from '@/lib/api/middleware';
import { safetyService } from '@/lib/services/safety-service';

async function handler(request: NextRequest) {
    try {
        const user = (request as any).user;
        const body = await request.json();

        if (!body.content) {
            return createErrorResponse('VALIDATION_ERROR', 'Content is required for safety check', 400);
        }

        const result = await safetyService.checkContentSafety(body.content);

        // Audit log the event
        await safetyService.logSafetyEvent(user.userId, 'CONTENT_SAFETY_CHECK', {
            isSafe: result.isSafe,
            violationCount: result.violations.length,
            contentPreview: body.content.substring(0, 100)
        });

        return createSuccessResponse(result);
    } catch (error: any) {
        console.error('Safety check route error:', error);
        return createErrorResponse('INTERNAL_ERROR', 'Failed to perform safety check', 500);
    }
}

export const POST = requireAuth(handler);
