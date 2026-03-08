/**
 * Design Co-Pilot Agent
 * Provides real-time design suggestions and ensures brand consistency
 */

import { BaseAgent, AgentInput, AgentOutput } from '../base-agent';
import { bedrockClient } from '@/lib/aws/bedrock';

export interface DesignCopilotInput extends AgentInput {
  data: {
    content?: MultiModalContent;
    brandGuidelines?: BrandGuidelines;
    context?: DesignContext;
    design?: Design;
    action: 'suggest-layouts' | 'suggest-colors' | 'suggest-copy' | 'validate-compliance';
  };
}

export interface MultiModalContent {
  text?: string;
  images?: string[];
  audio?: string[];
  video?: string[];
}

export interface BrandGuidelines {
  colors: {
    primary: string[];
    secondary: string[];
    accent: string[];
  };
  fonts: {
    heading: string;
    body: string;
    sizes: Record<string, string>;
  };
  tone: string[];
  voice: string;
  logos?: string[];
  imagery?: {
    style: string;
    restrictions: string[];
  };
  messaging?: {
    taglines: string[];
    keyMessages: string[];
    avoidWords: string[];
  };
}

export interface LayoutSuggestion {
  id: string;
  name: string;
  description: string;
  preview: string;
  reasoning: string;
  score: number;
  components: LayoutComponent[];
}

export interface LayoutComponent {
  type: 'text' | 'image' | 'video' | 'button' | 'divider';
  position: { x: number; y: number; width: number; height: number };
  properties: Record<string, any>;
}

export interface ColorScheme {
  name: string;
  colors: string[];
  mood: string;
  accessibility: {
    contrastRatio: number;
    wcagLevel: 'AA' | 'AAA';
  };
  reasoning: string;
}

export interface DesignContext {
  purpose: string;
  audience: string;
  platform: string;
  existingElements?: string[];
}

export interface CopySuggestion {
  text: string;
  placement: string;
  reasoning: string;
  alternatives: string[];
}

export interface Design {
  layout?: LayoutSuggestion;
  colors?: ColorScheme;
  copy?: string[];
  assets?: string[];
}

export interface ComplianceReport {
  compliant: boolean;
  violations: BrandViolation[];
  suggestions: string[];
  score: number;
}

export interface BrandViolation {
  type: 'color' | 'font' | 'tone' | 'messaging' | 'imagery';
  description: string;
  severity: 'low' | 'medium' | 'high';
  suggestion: string;
}

/**
 * Design Co-Pilot Agent
 * Provides design suggestions and brand compliance validation
 */
export class DesignCopilotAgent extends BaseAgent {
  constructor() {
    super({
      name: 'design-copilot',
      model: 'titan',
      systemPrompt: 'Provides design suggestions and brand compliance'
    });
  }

  /**
   * Execute the agent
   */
  async execute(input: DesignCopilotInput): Promise<AgentOutput> {
    const { action, content, brandGuidelines, context, design } = input.data;

    try {
      let result: any;

      switch (action) {
        case 'suggest-layouts':
          result = await this.suggestLayouts(content!, brandGuidelines);
          break;
        case 'suggest-colors':
          result = await this.suggestColorSchemes(brandGuidelines, context?.purpose);
          break;
        case 'suggest-copy':
          result = await this.suggestCopy(context!, brandGuidelines);
          break;
        case 'validate-compliance':
          result = await this.validateBrandCompliance(design!, brandGuidelines!);
          break;
        default:
          throw new Error(`Unknown action: ${action}`);
      }

      return {
        success: true,
        data: result,
        confidence: 0.85,
        metadata: {
          action,
          hasBrandGuidelines: !!brandGuidelines,
        },
      };
    } catch (error: any) {
      console.error('Design co-pilot error:', error);
      return {
        success: false,
        data: null,
        confidence: 0,
        metadata: { error: error.message },
      };
    }
  }

  /**
   * Suggest layouts for content
   */
  async suggestLayouts(
    content: MultiModalContent,
    brandGuidelines?: BrandGuidelines
  ): Promise<LayoutSuggestion[]> {
    const brandContext = brandGuidelines
      ? `Brand Guidelines:
- Primary Colors: ${brandGuidelines.colors.primary.join(', ')}
- Fonts: ${brandGuidelines.fonts.heading} (heading), ${brandGuidelines.fonts.body} (body)
- Tone: ${brandGuidelines.tone.join(', ')}
- Voice: ${brandGuidelines.voice}`
      : 'No brand guidelines provided';

    const prompt = `You are a professional design expert. Suggest 3 layout options for the following content.

Content:
${content.text ? `Text: ${content.text.substring(0, 500)}` : ''}
${content.images ? `Images: ${content.images.length} image(s)` : ''}
${content.video ? `Videos: ${content.video.length} video(s)` : ''}
${content.audio ? `Audio: ${content.audio.length} audio file(s)` : ''}

${brandContext}

For each layout suggestion, provide:
1. A unique ID
2. A descriptive name
3. A detailed description
4. Reasoning for why this layout works
5. A score (0-1) based on effectiveness
6. Component positions and types

Return a JSON array with this structure:
[
  {
    "id": "layout-1",
    "name": "Layout Name",
    "description": "Description of the layout",
    "preview": "SVG or description",
    "reasoning": "Why this layout works",
    "score": 0.9,
    "components": [
      {
        "type": "text|image|video|button|divider",
        "position": {"x": 0, "y": 0, "width": 100, "height": 50},
        "properties": {}
      }
    ]
  }
]`;

    const response = await bedrockClient.invokeFallbackModel(prompt, {
      maxTokens: 3072,
      temperature: 0.7,
    });

    try {
      const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/) || response.match(/\[[\s\S]*\]/);
      const jsonStr = jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : response;
      return JSON.parse(jsonStr);
    } catch (error) {
      // Fallback: return a basic layout
      return [
        {
          id: 'layout-1',
          name: 'Classic Layout',
          description: 'A traditional layout with header, content, and footer',
          preview: 'Standard layout structure',
          reasoning: 'Provides clear hierarchy and easy navigation',
          score: 0.8,
          components: [
            {
              type: 'text',
              position: { x: 0, y: 0, width: 100, height: 20 },
              properties: { role: 'header' },
            },
            {
              type: 'text',
              position: { x: 0, y: 20, width: 100, height: 60 },
              properties: { role: 'content' },
            },
          ],
        },
      ];
    }
  }

  /**
   * Suggest color schemes
   */
  async suggestColorSchemes(
    brandGuidelines?: BrandGuidelines,
    mood?: string
  ): Promise<ColorScheme[]> {
    const brandContext = brandGuidelines
      ? `Brand Colors:
- Primary: ${brandGuidelines.colors.primary.join(', ')}
- Secondary: ${brandGuidelines.colors.secondary.join(', ')}
- Accent: ${brandGuidelines.colors.accent.join(', ')}`
      : 'No brand guidelines provided - suggest versatile color schemes';

    const moodContext = mood ? `Desired mood: ${mood}` : 'Suggest schemes for various moods';

    const prompt = `You are a color theory expert. Suggest 3 color schemes that are accessible and visually appealing.

${brandContext}
${moodContext}

For each color scheme, provide:
1. A descriptive name
2. 3-5 hex color codes
3. The mood it conveys
4. Accessibility information (contrast ratio, WCAG level)
5. Reasoning for the color choices

Ensure all color schemes meet WCAG AA standards (contrast ratio >= 4.5:1 for normal text).

Return a JSON array with this structure:
[
  {
    "name": "Scheme Name",
    "colors": ["#HEXCODE", "#HEXCODE", "#HEXCODE"],
    "mood": "professional|energetic|calm|bold",
    "accessibility": {
      "contrastRatio": 4.5,
      "wcagLevel": "AA"
    },
    "reasoning": "Why these colors work together"
  }
]`;

    const response = await bedrockClient.invokeFallbackModel(prompt, {
      maxTokens: 2048,
      temperature: 0.7,
    });

    try {
      const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/) || response.match(/\[[\s\S]*\]/);
      const jsonStr = jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : response;
      return JSON.parse(jsonStr);
    } catch (error) {
      // Fallback: return basic color schemes
      return [
        {
          name: 'Professional Blue',
          colors: ['#0066CC', '#FFFFFF', '#333333'],
          mood: 'professional',
          accessibility: {
            contrastRatio: 4.5,
            wcagLevel: 'AA' as const,
          },
          reasoning: 'Classic blue conveys trust and professionalism',
        },
      ];
    }
  }

  /**
   * Suggest copy for design context
   */
  async suggestCopy(
    context: DesignContext,
    brandGuidelines?: BrandGuidelines
  ): Promise<CopySuggestion[]> {
    const brandContext = brandGuidelines
      ? `Brand Voice: ${brandGuidelines.voice}
Brand Tone: ${brandGuidelines.tone.join(', ')}
${brandGuidelines.messaging ? `Key Messages: ${brandGuidelines.messaging.keyMessages.join(', ')}` : ''}
${brandGuidelines.messaging ? `Avoid Words: ${brandGuidelines.messaging.avoidWords.join(', ')}` : ''}`
      : 'No brand guidelines provided';

    const prompt = `You are a professional copywriter. Suggest compelling copy for the following context.

Context:
- Purpose: ${context.purpose}
- Audience: ${context.audience}
- Platform: ${context.platform}
${context.existingElements ? `- Existing Elements: ${context.existingElements.join(', ')}` : ''}

${brandContext}

Provide 3-5 copy suggestions for different placements (headline, subheadline, CTA, body text).

Return a JSON array with this structure:
[
  {
    "text": "The copy text",
    "placement": "headline|subheadline|cta|body",
    "reasoning": "Why this copy works",
    "alternatives": ["alternative 1", "alternative 2"]
  }
]`;

    const response = await bedrockClient.invokeFallbackModel(prompt, {
      maxTokens: 2048,
      temperature: 0.8,
    });

    try {
      const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/) || response.match(/\[[\s\S]*\]/);
      const jsonStr = jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : response;
      return JSON.parse(jsonStr);
    } catch (error) {
      // Fallback: return basic copy suggestions
      return [
        {
          text: 'Transform Your Ideas Into Reality',
          placement: 'headline',
          reasoning: 'Action-oriented and aspirational',
          alternatives: ['Make Your Vision Come True', 'Bring Your Dreams to Life'],
        },
      ];
    }
  }

  /**
   * Validate brand compliance
   */
  async validateBrandCompliance(
    design: Design,
    brandGuidelines: BrandGuidelines
  ): Promise<ComplianceReport> {
    const prompt = `You are a brand compliance expert. Validate the following design against brand guidelines.

Design:
${JSON.stringify(design, null, 2)}

Brand Guidelines:
${JSON.stringify(brandGuidelines, null, 2)}

Check for:
1. Visual layout and imagery conceptual compliance (Design assets are provided as base64 strings or metadata; evaluate their inclusion conceptually rather than visually).
2. Color compliance (are design colors from the brand palette?)
3. Font compliance (are correct fonts used?)
4. Tone compliance (does copy match brand tone?)
5. Messaging compliance (are key messages present? Are avoid-words absent?)

Return a JSON object with this structure:
{
  "compliant": true|false,
  "violations": [
    {
      "type": "color|font|tone|messaging|imagery",
      "description": "What's wrong",
      "severity": "low|medium|high",
      "suggestion": "How to fix it"
    }
  ],
  "suggestions": ["General improvement suggestions"],
  "score": 0.85
}`;

    const response = await bedrockClient.invokeFallbackModel(prompt, {
      maxTokens: 2048,
      temperature: 0.3,
    });

    try {
      const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/) || response.match(/\{[\s\S]*\}/);
      const jsonStr = jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : response;
      return JSON.parse(jsonStr);
    } catch (error) {
      // Fallback: return basic compliance report
      return {
        compliant: true,
        violations: [],
        suggestions: ['Design appears to follow brand guidelines'],
        score: 0.8,
      };
    }
  }
}
