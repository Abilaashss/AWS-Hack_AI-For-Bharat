/**
 * Content Model
 * Handles content data operations in DynamoDB
 */

import { v4 as uuidv4 } from 'uuid';
import { dynamoDBService } from '@/lib/aws/dynamodb';
import { dynamoDBConfig } from '@/lib/config/aws';
import { Content, ContentMetadata } from '@/lib/types';

export class ContentModel {
  private tableName = dynamoDBConfig.tables.content;

  /**
   * Create new content
   */
  async create(data: {
    userId: string;
    type: Content['type'];
    data: string;
    metadata: ContentMetadata;
    workflow?: Content['workflow'];
  }): Promise<Content> {
    const now = new Date();

    const content: Content = {
      id: uuidv4(),
      userId: data.userId,
      type: data.type,
      data: data.data,
      metadata: data.metadata,
      workflow: data.workflow,
      analytics: {
        views: 0,
        shares: 0,
        clicks: 0,
        engagement: 0,
      },
      createdAt: now,
      updatedAt: now,
    };

    await dynamoDBService.put(this.tableName, content);
    return content;
  }

  /**
   * Find content by ID
   */
  async findById(id: string): Promise<Content | null> {
    const result = await dynamoDBService.get(this.tableName, { id });
    return result as Content | null;
  }

  /**
   * Find all content by user ID
   */
  async findByUserId(
    userId: string,
    options?: {
      limit?: number;
      startKey?: string;
    }
  ): Promise<Content[]> {
    const results = await dynamoDBService.query(
      this.tableName,
      'userId = :userId',
      { ':userId': userId },
      {
        indexName: 'userId-createdAt-index',
        limit: options?.limit,
        scanIndexForward: false, // Most recent first
      }
    );

    return results as Content[];
  }

  /**
   * Update content
   */
  async update(id: string, updates: Partial<Content>): Promise<Content> {
    const updatedContent = await dynamoDBService.update(this.tableName, { id }, {
      ...updates,
      updatedAt: new Date(),
    });

    return updatedContent as Content;
  }

  /**
   * Soft delete content
   */
  async softDelete(id: string): Promise<Content> {
    return this.update(id, { deletedAt: new Date() });
  }

  /**
   * Permanently delete content
   */
  async delete(id: string): Promise<void> {
    await dynamoDBService.delete(this.tableName, { id });
  }

  /**
   * Restore soft-deleted content
   */
  async restore(id: string): Promise<Content> {
    const content = await this.findById(id);
    if (!content) {
      throw new Error('Content not found');
    }

    const { deletedAt, ...rest } = content;
    return this.update(id, rest);
  }

  /**
   * Search content by tags
   */
  async searchByTags(userId: string, tags: string[]): Promise<Content[]> {
    const allContent = await this.findByUserId(userId);
    
    return allContent.filter((content) =>
      tags.some((tag) => content.metadata.tags.includes(tag))
    );
  }

  /**
   * Update analytics
   */
  async updateAnalytics(
    id: string,
    analytics: Partial<Content['analytics']>
  ): Promise<Content> {
    const content = await this.findById(id);
    if (!content) {
      throw new Error('Content not found');
    }

    return this.update(id, {
      analytics: { ...content.analytics, ...analytics },
    });
  }

  /**
   * Increment view count
   */
  async incrementViews(id: string): Promise<Content> {
    const content = await this.findById(id);
    if (!content) {
      throw new Error('Content not found');
    }

    return this.updateAnalytics(id, {
      views: content.analytics.views + 1,
    });
  }

  /**
   * Get content in trash (soft deleted)
   */
  async getTrash(userId: string): Promise<Content[]> {
    const allContent = await this.findByUserId(userId);
    return allContent.filter((content) => content.deletedAt !== undefined);
  }

  /**
   * Get active content (not deleted)
   */
  async getActive(userId: string): Promise<Content[]> {
    const allContent = await this.findByUserId(userId);
    return allContent.filter((content) => content.deletedAt === undefined);
  }
}

// Singleton instance
export const contentModel = new ContentModel();
