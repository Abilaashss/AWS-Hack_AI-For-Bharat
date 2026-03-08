import { NextRequest, NextResponse } from 'next/server';
import { publishingService } from '@/lib/services/publishing-service';
import { verifyAuth } from '@/lib/api/middleware';

export async function POST(request: NextRequest) {
    try {
        const user = await verifyAuth(request);
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { action, content, platform, accessToken, format } = body;

        if (!action || !content) {
            return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
        }

        if (action === 'export') {
            const url = await publishingService.generateExportUrl(content, format || 'md');
            return NextResponse.json({ data: { url } });
        }

        if (action === 'social') {
            if (!platform || !accessToken) {
                return NextResponse.json({ error: 'Platform and accessToken required for social publishing' }, { status: 400 });
            }
            const result = await publishingService.publishToSocial(content, platform, accessToken);
            return NextResponse.json({ data: result });
        }

        return NextResponse.json({ error: 'Invalid publishing action' }, { status: 400 });

    } catch (error) {
        const err = error as any;
        return NextResponse.json({ error: err.message }, { status: err.statusCode || 500 });
    }
}
