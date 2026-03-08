import { NextRequest, NextResponse } from 'next/server';
import { contentService } from '@/lib/services/content-service';
import { verifyAuth } from '@/lib/api/middleware';

export async function POST(request: NextRequest) {
    try {
        const user = await verifyAuth(request);
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const content = await contentService.createContent({
            ...body,
            userId: user.id,
        });

        return NextResponse.json({ data: content }, { status: 201 });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: error.statusCode || 500 });
    }
}

export async function GET(request: NextRequest) {
    try {
        const user = await verifyAuth(request);
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const contentId = searchParams.get('id');

        if (contentId) {
            const content = await contentService.getContent(user.id, contentId);
            if (!content) {
                return NextResponse.json({ error: 'Not found' }, { status: 404 });
            }
            return NextResponse.json({ data: content });
        }

        const contents = await contentService.listContent(user.id);
        return NextResponse.json({ data: contents });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: error.statusCode || 500 });
    }
}

export async function PATCH(request: NextRequest) {
    try {
        const user = await verifyAuth(request);
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { id, ...updates } = body;

        if (!id) {
            return NextResponse.json({ error: 'Content id is required' }, { status: 400 });
        }

        const content = await contentService.updateContent(user.id, id, updates);
        return NextResponse.json({ data: content });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: error.statusCode || 500 });
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const user = await verifyAuth(request);
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const contentId = searchParams.get('id');

        if (!contentId) {
            return NextResponse.json({ error: 'Content ID required' }, { status: 400 });
        }

        await contentService.deleteContent(user.id, contentId);
        return NextResponse.json({ data: { success: true } });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: error.statusCode || 500 });
    }
}
