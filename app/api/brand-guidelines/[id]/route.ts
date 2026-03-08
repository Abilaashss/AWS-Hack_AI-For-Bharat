import { NextRequest, NextResponse } from 'next/server';
import { brandGuidelinesModel } from '@/lib/db/models';
import { requireAuth } from '@/lib/auth/middleware';
import { createSuccessResponse, createErrorResponse } from '@/lib/api/middleware';

async function getHandler(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const user = (request as any).user;
        const id = params.id;

        const guidelines = await brandGuidelinesModel.findById(id);

        if (!guidelines) {
            return createErrorResponse('NOT_FOUND', 'Brand guidelines not found', 404);
        }

        if (guidelines.userId !== user.userId) {
            return createErrorResponse('UNAUTHORIZED', 'Not authorized to view these guidelines', 403);
        }

        return createSuccessResponse(guidelines);
    } catch (error: any) {
        console.error('Error fetching brand guidelines:', error);
        return createErrorResponse('INTERNAL_ERROR', 'Failed to fetch brand guidelines', 500);
    }
}

async function putHandler(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const user = (request as any).user;
        const id = params.id;
        const body = await request.json();

        const existing = await brandGuidelinesModel.findById(id);
        if (!existing) {
            return createErrorResponse('NOT_FOUND', 'Brand guidelines not found', 404);
        }

        if (existing.userId !== user.userId) {
            return createErrorResponse('UNAUTHORIZED', 'Not authorized to update these guidelines', 403);
        }

        const updatedGuidelines = await brandGuidelinesModel.update(id, body);
        return createSuccessResponse(updatedGuidelines);
    } catch (error: any) {
        console.error('Error updating brand guidelines:', error);
        return createErrorResponse('INTERNAL_ERROR', 'Failed to update brand guidelines', 500);
    }
}

async function deleteHandler(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const user = (request as any).user;
        const id = params.id;

        const existing = await brandGuidelinesModel.findById(id);
        if (!existing) {
            return createErrorResponse('NOT_FOUND', 'Brand guidelines not found', 404);
        }

        if (existing.userId !== user.userId) {
            return createErrorResponse('UNAUTHORIZED', 'Not authorized to delete these guidelines', 403);
        }

        await brandGuidelinesModel.delete(id);
        return createSuccessResponse({ deleted: true }, 200);
    } catch (error: any) {
        console.error('Error deleting brand guidelines:', error);
        return createErrorResponse('INTERNAL_ERROR', 'Failed to delete brand guidelines', 500);
    }
}

export const GET = requireAuth(getHandler as any);
export const PUT = requireAuth(putHandler as any);
export const DELETE = requireAuth(deleteHandler as any);
