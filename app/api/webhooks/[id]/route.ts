import { NextRequest, NextResponse } from 'next/server';
import { webhookModel } from '@/lib/db/models';
import { requireAuth } from '@/lib/auth/middleware';
import { createSuccessResponse, createErrorResponse } from '@/lib/api/middleware';

async function getHandler(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const user = (request as any).user;
        const id = params.id;

        const webhook = await webhookModel.findById(id);

        if (!webhook) {
            return createErrorResponse('NOT_FOUND', 'Webhook not found', 404);
        }

        if (webhook.userId !== user.userId) {
            return createErrorResponse('UNAUTHORIZED', 'Not authorized to view this webhook', 403);
        }

        return createSuccessResponse(webhook);
    } catch (error: any) {
        console.error('Error fetching webhook:', error);
        return createErrorResponse('INTERNAL_ERROR', 'Failed to fetch webhook', 500);
    }
}

async function putHandler(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const user = (request as any).user;
        const id = params.id;
        const body = await request.json();

        const existing = await webhookModel.findById(id);
        if (!existing) {
            return createErrorResponse('NOT_FOUND', 'Webhook not found', 404);
        }

        if (existing.userId !== user.userId) {
            return createErrorResponse('UNAUTHORIZED', 'Not authorized to update this webhook', 403);
        }

        const updatedWebhook = await webhookModel.update(id, body);
        return createSuccessResponse(updatedWebhook);
    } catch (error: any) {
        console.error('Error updating webhook:', error);
        return createErrorResponse('INTERNAL_ERROR', 'Failed to update webhook', 500);
    }
}

async function deleteHandler(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const user = (request as any).user;
        const id = params.id;

        const existing = await webhookModel.findById(id);
        if (!existing) {
            return createErrorResponse('NOT_FOUND', 'Webhook not found', 404);
        }

        if (existing.userId !== user.userId) {
            return createErrorResponse('UNAUTHORIZED', 'Not authorized to delete this webhook', 403);
        }

        await webhookModel.delete(id);
        return createSuccessResponse({ deleted: true }, 200);
    } catch (error: any) {
        console.error('Error deleting webhook:', error);
        return createErrorResponse('INTERNAL_ERROR', 'Failed to delete webhook', 500);
    }
}

export const GET = requireAuth(getHandler as any);
export const PUT = requireAuth(putHandler as any);
export const DELETE = requireAuth(deleteHandler as any);
