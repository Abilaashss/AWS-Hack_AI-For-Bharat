import { NextRequest, NextResponse } from 'next/server';
import { analyticsService, AnalyticsEvent } from '@/lib/services/analytics-service';
import { verifyAuth } from '@/lib/api/middleware';

// POST /api/analytics
export async function POST(request: NextRequest) {
    try {
        const user = await verifyAuth(request);
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const event: Omit<AnalyticsEvent, 'id' | 'timestamp'> = {
            userId: user.id,
            eventType: body.eventType,
            targetId: body.targetId,
            metadata: body.metadata || {}
        };

        const tracked = await analyticsService.trackEvent(event);
        return NextResponse.json({ data: tracked }, { status: 201 });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: error.statusCode || 500 });
    }
}

// GET /api/analytics
export async function GET(request: NextRequest) {
    try {
        const user = await verifyAuth(request);
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const limit = parseInt(searchParams.get('limit') || '50', 10);

        const history = await analyticsService.getUserHistory(user.id, limit);
        return NextResponse.json({ data: history });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: error.statusCode || 500 });
    }
}
