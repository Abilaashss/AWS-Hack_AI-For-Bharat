import { v4 as uuidv4 } from 'uuid';
import { dynamoDBService as dynamoDb } from '@/lib/aws/dynamodb';
import { env } from '@/lib/config/env';

export interface AnalyticsEvent {
    id: string;
    userId: string;
    eventType: 'view' | 'edit' | 'generate' | 'publish' | 'export';
    targetId?: string; // Content ID, Project ID, etc.
    metadata: Record<string, any>;
    timestamp: string;
}

export class AnalyticsService {
    private readonly tableName = env.awsDynamoDbTablePrefix + '-analytics';

    async trackEvent(event: Omit<AnalyticsEvent, 'id' | 'timestamp'>) {
        const timestamp = new Date().toISOString();

        const trackingEvent: AnalyticsEvent = {
            ...event,
            id: uuidv4(),
            timestamp,
        };

        try {
            await dynamoDb.put(this.tableName, {
                ...trackingEvent,
                PK: `USER#${event.userId}`,
                SK: `EVENT#${timestamp}#${trackingEvent.id}`,
                GSI1PK: `TYPE#${event.eventType}`,
                GSI1SK: `TIME#${timestamp}`,
                Type: 'AnalyticsEvent',
            });
            return trackingEvent;
        } catch (error) {
            console.error('Failed to track analytics event:', error);
            // Fail silently for analytics so we don't block critical paths
        }
    }

    async getUserHistory(userId: string, limit = 50): Promise<AnalyticsEvent[]> {
        try {
            const Items = await dynamoDb.query(
                this.tableName,
                'PK = :pk AND begins_with(SK, :skPrefix)',
                {
                    ':pk': `USER#${userId}`,
                    ':skPrefix': 'EVENT#',
                },
                { limit, scanIndexForward: false }
            );
            if (!Items) return [];

            return Items.map((item: any) => {
                const { PK, SK, GSI1PK, GSI1SK, Type, ...event } = item;
                return event as AnalyticsEvent;
            });
        } catch (error) {
            console.error('Failed to fetch user analytics:', error);
            return [];
        }
    }
}

export const analyticsService = new AnalyticsService();
