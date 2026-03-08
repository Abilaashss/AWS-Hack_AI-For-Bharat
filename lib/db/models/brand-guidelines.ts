/**
 * Brand Guidelines Model
 * Handles brand guidelines data operations in DynamoDB
 */

import { v4 as uuidv4 } from 'uuid';
import { dynamoDBService } from '@/lib/aws/dynamodb';
import { dynamoDBConfig } from '@/lib/config/aws';
import { BrandGuidelines, Logo } from '@/lib/types';

export class BrandGuidelinesModel {
  private tableName = dynamoDBConfig.tables.brandGuidelines;

  /**
   * Create new brand guidelines
   */
  async create(data: {
    userId: string;
    name: string;
    colors: BrandGuidelines['colors'];
    fonts: BrandGuidelines['fonts'];
    tone: string[];
    voice: string;
    logos?: string[];
    imagery?: BrandGuidelines['imagery'];
    messaging?: BrandGuidelines['messaging'];
  }): Promise<BrandGuidelines> {
    const now = new Date();

    const brandGuidelines: BrandGuidelines = {
      id: uuidv4(),
      userId: data.userId,
      name: data.name,
      colors: data.colors,
      fonts: data.fonts,
      tone: data.tone,
      voice: data.voice,
      logos: data.logos || [],
      imagery: data.imagery || {
        style: '',
        restrictions: [],
      },
      messaging: data.messaging || {
        taglines: [],
        keyMessages: [],
        avoidWords: [],
      },
      createdAt: now,
      updatedAt: now,
    };

    await dynamoDBService.put(this.tableName, brandGuidelines);
    return brandGuidelines;
  }

  /**
   * Find brand guidelines by ID
   */
  async findById(id: string): Promise<BrandGuidelines | null> {
    const result = await dynamoDBService.get(this.tableName, { id });
    return result as BrandGuidelines | null;
  }

  /**
   * Find all brand guidelines by user ID
   */
  async findByUserId(userId: string): Promise<BrandGuidelines[]> {
    const results = await dynamoDBService.query(
      this.tableName,
      'userId = :userId',
      { ':userId': userId },
      {
        indexName: 'userId-createdAt-index',
        scanIndexForward: false,
      }
    );

    return results as BrandGuidelines[];
  }

  /**
   * Update brand guidelines
   */
  async update(
    id: string,
    updates: Partial<BrandGuidelines>
  ): Promise<BrandGuidelines> {
    const updatedGuidelines = await dynamoDBService.update(this.tableName, { id }, {
      ...updates,
      updatedAt: new Date(),
    });

    return updatedGuidelines as BrandGuidelines;
  }

  /**
   * Update colors
   */
  async updateColors(
    id: string,
    colors: Partial<BrandGuidelines['colors']>
  ): Promise<BrandGuidelines> {
    const guidelines = await this.findById(id);
    if (!guidelines) {
      throw new Error('Brand guidelines not found');
    }

    return this.update(id, {
      colors: { ...guidelines.colors, ...colors },
    });
  }

  /**
   * Update fonts
   */
  async updateFonts(
    id: string,
    fonts: Partial<BrandGuidelines['fonts']>
  ): Promise<BrandGuidelines> {
    const guidelines = await this.findById(id);
    if (!guidelines) {
      throw new Error('Brand guidelines not found');
    }

    return this.update(id, {
      fonts: { ...guidelines.fonts, ...fonts },
    });
  }

  /**
   * Add logo
   */
  async addLogo(id: string, logo: string): Promise<BrandGuidelines> {
    const guidelines = await this.findById(id);
    if (!guidelines) {
      throw new Error('Brand guidelines not found');
    }

    return this.update(id, {
      logos: [...(guidelines.logos || []), logo],
    });
  }

  /**
   * Remove logo
   */
  async removeLogo(id: string, logoUrl: string): Promise<BrandGuidelines> {
    const guidelines = await this.findById(id);
    if (!guidelines) {
      throw new Error('Brand guidelines not found');
    }

    return this.update(id, {
      logos: (guidelines.logos || []).filter((l) => l !== logoUrl),
    });
  }

  /**
   * Update messaging
   */
  async updateMessaging(
    id: string,
    messaging: Partial<BrandGuidelines['messaging']>
  ): Promise<BrandGuidelines> {
    const guidelines = await this.findById(id);
    if (!guidelines) {
      throw new Error('Brand guidelines not found');
    }

    return this.update(id, {
      messaging: { ...(guidelines.messaging || { taglines: [], keyMessages: [], avoidWords: [] }), ...messaging } as BrandGuidelines['messaging'],
    });
  }

  /**
   * Delete brand guidelines
   */
  async delete(id: string): Promise<void> {
    await dynamoDBService.delete(this.tableName, { id });
  }

  /**
   * Validate content against brand guidelines
   */
  validateContent(
    guidelines: BrandGuidelines,
    content: { text: string; colors?: string[] }
  ): { valid: boolean; violations: string[] } {
    const violations: string[] = [];

    // Check for avoided words
    const lowerText = content.text.toLowerCase();
    for (const word of guidelines.messaging?.avoidWords || []) {
      if (lowerText.includes(word.toLowerCase())) {
        violations.push(`Contains avoided word: "${word}"`);
      }
    }

    // Check colors if provided
    if (content.colors) {
      const allowedColors = [
        ...guidelines.colors.primary,
        ...guidelines.colors.secondary,
        ...guidelines.colors.accent,
      ];

      for (const color of content.colors) {
        if (!allowedColors.includes(color)) {
          violations.push(`Color "${color}" not in brand guidelines`);
        }
      }
    }

    return {
      valid: violations.length === 0,
      violations,
    };
  }
}

// Singleton instance
export const brandGuidelinesModel = new BrandGuidelinesModel();
