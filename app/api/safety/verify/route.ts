import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import { createSuccessResponse, createErrorResponse } from '@/lib/api/middleware';
import { safetyService } from '@/lib/services/safety-service';

async function handler(request: NextRequest) {
    try {
        const user = (request as any).user;
        const body = await request.json();

        if (!body.content) {
            return createErrorResponse('VALIDATION_ERROR', 'Content is required for fact verification', 400);
        }

        const result = await safetyService.verifyFacts(body.content);

        // Audit log the event
        await safetyService.logSafetyEvent(user.userId, 'FACT_VERIFICATION', {
            isVerified: result.verified,
            confidence: result.confidence,
            disputedClaimsCount: result.disputedClaims.length,
            contentPreview: body.content.substring(0, 100)
        });

        return createSuccessResponse(result);
    } catch (error: any) {
        console.error('Fact verification route error:', error);
        return createErrorResponse('INTERNAL_ERROR', 'Failed to perform fact verification', 500);
    }
}

export const POST = requireAuth(handler);
