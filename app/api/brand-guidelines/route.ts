import { NextRequest, NextResponse } from 'next/server';
import { brandGuidelinesModel } from '@/lib/db/models';
import { requireAuth } from '@/lib/auth/middleware';
import { createSuccessResponse, createErrorResponse } from '@/lib/api/middleware';

async function getHandler(request: NextRequest) {
    try {
        const user = (request as any).user;
        const guidelines = await brandGuidelinesModel.findByUserId(user.userId);
        return createSuccessResponse(guidelines);
    } catch (error: any) {
        console.error('Error fetching brand guidelines:', error);
        return createErrorResponse('INTERNAL_ERROR', 'Failed to fetch brand guidelines', 500);
    }
}

async function postHandler(request: NextRequest) {
    try {
        const user = (request as any).user;
        const body = await request.json();

        if (!body.name || !body.colors || !body.fonts || !body.tone || !body.voice) {
            return createErrorResponse('VALIDATION_ERROR', 'Missing required fields for brand guidelines', 400);
        }

        const newGuidelines = await brandGuidelinesModel.create({
            userId: user.userId,
            name: body.name,
            colors: body.colors,
            fonts: body.fonts,
            tone: body.tone,
            voice: body.voice,
            logos: body.logos || [],
            imagery: body.imagery,
            messaging: body.messaging
        });

        return createSuccessResponse(newGuidelines, 201);
    } catch (error: any) {
        console.error('Error creating brand guidelines:', error);
        return createErrorResponse('INTERNAL_ERROR', 'Failed to create brand guidelines', 500);
    }
}

export const GET = requireAuth(getHandler);
export const POST = requireAuth(postHandler);
