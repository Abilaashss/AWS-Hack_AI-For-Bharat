/**
 * Content Generator Agent
 * Generates personalized content for different audiences and platforms
 */

import { BaseAgent, AgentInput, AgentOutput } from '../base-agent';
import { AudienceProfile, Platform } from '@/lib/types';

export interface ContentGeneratorInput {
  sourceContent: string;
  audience?: AudienceProfile;
  platforms?: Platform[];
  platform?: Platform;
}

export interface GeneratedContent {
  text: string;
  platform: Platform;
  metadata: {
    characterCount: number;
    wordCount: number;
    hashtags?: string[];
    mentions?: string[];
  };
  variations: string[];
}

export class ContentGeneratorAgent extends BaseAgent {
  constructor() {
    super({
      name: 'content-generator',
      model: 'titan',
      temperature: 0.8,
      systemPrompt: `You are an expert content generator. Your role is to:
1. Adapt content for different audiences and platforms
2. Maintain message consistency across platforms
3. Apply platform-specific formatting and constraints
4. Optimize for engagement while preserving core message

Always respect platform character limits and formatting rules.`,
    });
  }

  async execute(input: AgentInput): Promise<AgentOutput> {
    const { sourceContent, audience, platforms, platform } = input.data as ContentGeneratorInput;

    try {
      let generatedContent: GeneratedContent | Map<Platform, GeneratedContent>;

      if (platforms && platforms.length > 0) {
        // Generate for multiple platforms
        generatedContent = await this.generateMultiPlatform(sourceContent, platforms, audience);
      } else if (platform) {
        // Generate for single platform
        generatedContent = await this.generateForAudience(sourceContent, audience, platform);
      } else {
        throw new Error('Either platform or platforms must be specified');
      }

      return {
        success: true,
        data: generatedContent,
        confidence: 0.85,
        metadata: {
          sourceLength: sourceContent.length,
          platformCount: platforms?.length || 1,
        },
      };
    } catch (error: any) {
      console.error('Content generation failed:', error);
      return {
        success: false,
        data: null,
        confidence: 0,
        metadata: { error: error.message },
      };
    }
  }

  /**
   * Generate content for specific audience and platform
   */
  async generateForAudience(
    sourceContent: string,
    audience: AudienceProfile | undefined,
    platform: Platform
  ): Promise<GeneratedContent> {
    const platformConstraints = this.getPlatformConstraints(platform);

    const prompt = `Generate ${platform} content from the following source material.

Source Content:
"""
${sourceContent}
"""

${audience ? `Target Audience:
- Knowledge Level: ${audience.knowledgeLevel}
- Tone: ${audience.tone}
- Interests: ${audience.interests.join(', ')}
- Demographics: ${JSON.stringify(audience.demographics)}
` : ''}

Platform: ${platform}
Constraints:
${JSON.stringify(platformConstraints, null, 2)}

Generate optimized content that:
1. Fits within platform constraints
2. Matches audience characteristics
3. Preserves core message from source
4. Optimizes for engagement

Return JSON:
{
  "text": "generated content",
  "platform": "${platform}",
  "metadata": {
    "characterCount": number,
    "wordCount": number,
    "hashtags": ["tag1", "tag2"],
    "mentions": []
  },
  "variations": ["variation 1", "variation 2"]
}

Return ONLY the JSON, no additional text.`;

    const response = await this.invokeLLM(prompt);
    return this.parseJSON<GeneratedContent>(response);
  }

  /**
   * Generate content for multiple platforms
   */
  async generateMultiPlatform(
    sourceContent: string,
    platforms: Platform[],
    audience?: AudienceProfile
  ): Promise<Map<Platform, GeneratedContent>> {
    const results = new Map<Platform, GeneratedContent>();

    // Generate for each platform
    for (const platform of platforms) {
      const content = await this.generateForAudience(sourceContent, audience, platform);
      results.set(platform, content);
    }

    return results;
  }

  /**
   * Get platform-specific constraints
   */
  private getPlatformConstraints(platform: Platform): {
    maxLength: number;
    format: string;
    features: string[];
  } {
    const constraints = {
      twitter: {
        maxLength: 280,
        format: 'Short, punchy text with hashtags',
        features: ['hashtags', 'mentions', 'threads'],
      },
      linkedin: {
        maxLength: 3000,
        format: 'Professional, detailed posts',
        features: ['hashtags', 'mentions', 'long-form'],
      },
      instagram: {
        maxLength: 2200,
        format: 'Visual-first with engaging captions',
        features: ['hashtags', 'mentions', 'emojis'],
      },
      tiktok: {
        maxLength: 150,
        format: 'Very short, catchy hooks',
        features: ['hashtags', 'trends', 'hooks'],
      },
      blog: {
        maxLength: 10000,
        format: 'Long-form, structured articles',
        features: ['headings', 'paragraphs', 'formatting'],
      },
      email: {
        maxLength: 5000,
        format: 'Professional email format',
        features: ['subject', 'greeting', 'signature'],
      },
    };

    return constraints[platform] || constraints.blog;
  }

  /**
   * Optimize content for platform
   */
  async optimizeForPlatform(
    content: string,
    platform: Platform
  ): Promise<{
    text: string;
    optimizations: Array<{
      type: string;
      description: string;
      impact: 'low' | 'medium' | 'high';
    }>;
    score: number;
  }> {
    const constraints = this.getPlatformConstraints(platform);

    const prompt = `Optimize the following content for ${platform}.

Content:
"""
${content}
"""

Platform Constraints:
${JSON.stringify(constraints, null, 2)}

Optimize for:
1. Platform-specific best practices
2. Engagement and readability
3. Character limits and formatting
4. Hashtag and mention usage

Return JSON:
{
  "text": "optimized content",
  "optimizations": [
    {
      "type": "length|hashtags|formatting|tone|cta",
      "description": "what was optimized",
      "impact": "low|medium|high"
    }
  ],
  "score": 0 to 1 (quality score)
}

Return ONLY the JSON, no additional text.`;

    const response = await this.invokeLLM(prompt);
    return this.parseJSON(response);
  }

  /**
   * Verify message consistency across platforms
   */
  async verifyMessageConsistency(
    sourceContent: string,
    generatedContents: Map<Platform, GeneratedContent>
  ): Promise<{ consistent: boolean; consistency: number; issues: string[] }> {
    const contents = Array.from(generatedContents.values()).map((c) => c.text);

    const prompt = `Verify that all generated content versions maintain the same core message as the source.

Source Content:
"""
${sourceContent}
"""

Generated Versions:
${contents.map((c, i) => `Version ${i + 1}:\n${c}`).join('\n\n')}

Check if:
1. Core message is preserved across all versions
2. Key facts are consistent
3. Main points are maintained

Return JSON:
{
  "consistent": true|false,
  "consistency": 0 to 1,
  "issues": ["description of any inconsistencies"]
}

Return ONLY the JSON, no additional text.`;

    const response = await this.invokeLLM(prompt);
    return this.parseJSON(response);
  }
}
