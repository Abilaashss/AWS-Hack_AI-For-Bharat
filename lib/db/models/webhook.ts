import { v4 as uuidv4 } from 'uuid';
import { dynamoDBService } from '@/lib/aws/dynamodb';
import { dynamoDBConfig } from '@/lib/config/aws';

export interface Webhook {
    id: string;
    userId: string;
    url: string;
    events: string[];
    secret: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export class WebhookModel {
    private tableName = dynamoDBConfig.tables.webhooks;

    async create(data: {
        userId: string;
        url: string;
        events: string[];
    }): Promise<Webhook> {
        const now = new Date();

        // Generate a secure signing secret
        const secret = 'whsec_' + Buffer.from(uuidv4() + Date.now().toString()).toString('base64').replace(/=/g, '');

        const webhook: Webhook = {
            id: uuidv4(),
            userId: data.userId,
            url: data.url,
            events: data.events,
            secret,
            isActive: true,
            createdAt: now,
            updatedAt: now,
        };

        await dynamoDBService.put(this.tableName, webhook);
        return webhook;
    }

    async findById(id: string): Promise<Webhook | null> {
        const result = await dynamoDBService.get(this.tableName, { id });
        return result as Webhook | null;
    }

    async findByUserId(userId: string): Promise<Webhook[]> {
        const results = await dynamoDBService.query(
            this.tableName,
            'userId = :userId',
            { ':userId': userId },
            { indexName: 'userId-index' }
        );
        return results as Webhook[];
    }

    async update(id: string, updates: Partial<Webhook>): Promise<Webhook> {
        const updatedWebhook = await dynamoDBService.update(this.tableName, { id }, {
            ...updates,
            updatedAt: new Date(),
        });
        return updatedWebhook as Webhook;
    }

    async delete(id: string): Promise<void> {
        await dynamoDBService.delete(this.tableName, { id });
    }
}

export const webhookModel = new WebhookModel();
