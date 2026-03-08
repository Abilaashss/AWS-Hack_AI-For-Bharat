import { v4 as uuidv4 } from 'uuid';
import { dynamoDBService as dynamoDb } from '@/lib/aws/dynamodb';
import { Content } from '@/lib/types';
import { env } from '@/lib/config/env';
import { AppError } from '@/lib/utils/errors';

export class ContentService {
    private readonly tableName = env.awsDynamoDbTablePrefix + '-content';

    /**
     * Create new content
     */
    async createContent(contentData: Partial<Content> & { userId: string, title: string, body: string, format: string }): Promise<Content> {
        const now = new Date().toISOString();

        // Validate required fields
        if (!contentData.userId) throw new AppError('userId is required', 400);
        if (!contentData.title) throw new AppError('title is required', 400);

        const content: Content = {
            id: uuidv4(),
            projectId: (contentData as any).projectId,
            userId: contentData.userId,
            title: contentData.title,
            body: contentData.body,
            format: contentData.format,
            status: contentData.status || 'draft',
            metadata: contentData.metadata || {},
            tags: (contentData as any).tags || [],
            createdAt: now as unknown as Date,
            updatedAt: now as unknown as Date,
            deletedAt: undefined,
        };

        try {
            await dynamoDb.put(this.tableName, {
                ...content,
                PK: `USER#${content.userId}`,
                SK: `CONTENT#${content.id}`,
                GSI1PK: `CONTENT#ALL`,
                GSI1SK: `CREATED#${now}`,
                Type: 'Content',
            });
            return content;
        } catch (error) {
            console.error('Error creating content:', error);
            throw new AppError('Failed to create content', 500);
        }
    }

    /**
     * Get content by ID
     */
    async getContent(userId: string, contentId: string): Promise<Content | null> {
        try {
            const Item = await dynamoDb.get(this.tableName, {
                PK: `USER#${userId}`,
                SK: `CONTENT#${contentId}`,
            });

            if (!Item || Item.deletedAt) {
                return null;
            }

            const { PK, SK, GSI1PK, GSI1SK, Type, ...content } = Item;
            return content as Content;
        } catch (error) {
            console.error('Error getting content:', error);
            throw new AppError('Failed to get content', 500);
        }
    }

    /**
     * Update content
     */
    async updateContent(userId: string, contentId: string, updates: Partial<Content>): Promise<Content> {
        const now = new Date().toISOString();

        // Prevent updating protected fields
        delete updates.id;
        delete updates.userId;
        delete updates.createdAt;

        // Build update expression
        let updateExpression = 'SET updatedAt = :updatedAt';
        const expressionAttributeValues: Record<string, any> = {
            ':updatedAt': now,
        };
        const expressionAttributeNames: Record<string, string> = {};

        for (const [key, value] of Object.entries(updates)) {
            if (value !== undefined) {
                // Handle reserved words in DynamoDB (like 'status')
                const attributeName = `#${key}`;
                updateExpression += `, ${attributeName} = :${key}`;
                expressionAttributeNames[attributeName] = key;
                expressionAttributeValues[`:${key}`] = value;
            }
        }

        try {
            const Attributes = await dynamoDb.update(
                this.tableName,
                {
                    PK: `USER#${userId}`,
                    SK: `CONTENT#${contentId}`,
                },
                updates
            );

            if (!Object.keys(Attributes).length) {
                throw new AppError('Content not found', 404);
            }

            const { PK, SK, GSI1PK, GSI1SK, Type, ...content } = Attributes;
            return content as Content;
        } catch (error: any) {
            console.error('Error updating content:', error);
            if (error.name === 'ConditionalCheckFailedException') {
                throw new AppError('Content not found or has been deleted', 404);
            }
            throw new AppError('Failed to update content', 500);
        }
    }

    /**
     * Soft delete content
     */
    async deleteContent(userId: string, contentId: string): Promise<void> {
        const now = new Date().toISOString();

        try {
            await dynamoDb.update(
                this.tableName,
                {
                    PK: `USER#${userId}`,
                    SK: `CONTENT#${contentId}`,
                },
                { deletedAt: now }
            );
        } catch (error: any) {
            console.error('Error deleting content:', error);
            if (error.name === 'ConditionalCheckFailedException') {
                throw new AppError('Content not found or already deleted', 404);
            }
            throw new AppError('Failed to delete content', 500);
        }
    }

    /**
     * List content for a user (excluding soft-deleted)
     */
    async listContent(userId: string): Promise<Content[]> {
        try {
            const Items = await dynamoDb.query(
                this.tableName,
                'PK = :pk AND begins_with(SK, :skPrefix)',
                {
                    ':pk': `USER#${userId}`,
                    ':skPrefix': 'CONTENT#',
                }
            );

            if (!Items) return [];

            return Items.filter(i => !i.deletedAt).map(item => {
                const { PK, SK, GSI1PK, GSI1SK, Type, ...content } = item;
                return content as Content;
            });
        } catch (error) {
            console.error('Error listing content:', error);
            throw new AppError('Failed to list content', 500);
        }
    }
}

export const contentService = new ContentService();
