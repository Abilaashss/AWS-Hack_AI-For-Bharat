import { NextRequest, NextResponse } from 'next/server';
import { webhookModel } from '@/lib/db/models';
import { requireAuth } from '@/lib/auth/middleware';
import { createSuccessResponse, createErrorResponse } from '@/lib/api/middleware';

async function getHandler(request: NextRequest) {
    try {
        const user = (request as any).user;
        const webhooks = await webhookModel.findByUserId(user.userId);
        return createSuccessResponse(webhooks);
    } catch (error: any) {
        console.error('Error fetching webhooks:', error);
        return createErrorResponse('INTERNAL_ERROR', 'Failed to fetch webhooks', 500);
    }
}

async function postHandler(request: NextRequest) {
    try {
        const user = (request as any).user;
        const body = await request.json();

        if (!body.url || !body.events || !Array.isArray(body.events) || body.events.length === 0) {
            return createErrorResponse('VALIDATION_ERROR', 'Missing required fields for webhook (url, events)', 400);
        }

        try {
            new URL(body.url);
        } catch (_) {
            return createErrorResponse('VALIDATION_ERROR', 'Invalid webhook URL format', 400);
        }

        const newWebhook = await webhookModel.create({
            userId: user.userId,
            url: body.url,
            events: body.events
        });

        return createSuccessResponse(newWebhook, 201);
    } catch (error: any) {
        console.error('Error creating webhook:', error);
        return createErrorResponse('INTERNAL_ERROR', 'Failed to create webhook', 500);
    }
}

export const GET = requireAuth(getHandler);
export const POST = requireAuth(postHandler);
