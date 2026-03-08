import { NextResponse } from 'next/server';
import { dynamoDBService } from '@/lib/aws/dynamodb';
import { dynamoDBConfig } from '@/lib/config/aws';

export async function GET() {
    try {
        // Check DB connectivity by trying to describe a table conceptually.
        // We'll just do a lightweight query or get.
        await dynamoDBService.query(
            dynamoDBConfig.tables.users,
            'id = :id',
            { ':id': 'health-check-id' }
        );

        return NextResponse.json({
            status: 'ok',
            timestamp: new Date().toISOString(),
            services: {
                database: 'up'
            }
        }, { status: 200 });

    } catch (error: any) {
        console.error('Health check failed:', error);
        return NextResponse.json({
            status: 'error',
            timestamp: new Date().toISOString(),
            error: error.message
        }, { status: 503 });
    }
}
