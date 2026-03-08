/**
 * Content Transform Agent
 * Transforms content to opposite perspectives while maintaining factual accuracy
 */

import { BaseAgent, AgentConfig, AgentInput, AgentOutput } from '../base-agent';
import { BiasAnalysis, TransformedContent, ContentChange } from '@/lib/types';

export interface ContentTransformInput {
  content: string;
  biasAnalysis: BiasAnalysis;
  options?: {
    targetPerspective?: 'opposite' | 'neutral' | 'custom';
    preserveStyle?: boolean;
    maintainLength?: boolean;
    customPerspective?: string;
  };
}

export class ContentTransformerAgent extends BaseAgent {
  constructor() {
    super({
      name: 'content-transformer',
      model: 'titan',
      temperature: 0.7,
      systemPrompt: `You are an expert content transformer and perspective analyst. Your role is a "Perspective Shifter" to:
1. Transform content to show alternative, nuanced, or opposing perspectives realistically.
2. Avoid simple contrarian reversals: provide a well-reasoned alternative viewpoint that a real person might hold.
3. Maintain factual accuracy while changing tone, framing, and context.
4. Document all changes with clear reasoning.

Always ensure factual claims remain accurate.`,
    });
  }

  async execute(input: AgentInput): Promise<AgentOutput> {
    const { content, options } = input.data as ContentTransformInput;
    // Map the bias analysis from prior subtasks or direct input
    const biasAnalysis = (input.data as any).biasAnalysis || (input.context && input.context['step-1-sentiment']);

    if (!biasAnalysis) {
      throw new Error("Missing biasAnalysis context from sentiment-analyzer dependency.");
    }

    try {
      // Transform perspective
      const transformedContent = await this.transformPerspective(
        content,
        biasAnalysis,
        options || {}
      );

      // Verify factual accuracy
      const accuracyCheck = await this.verifyFactualAccuracy(
        content,
        transformedContent.text
      );

      // Update factual accuracy score
      transformedContent.factualAccuracy = accuracyCheck.confidence;

      return {
        success: true,
        data: transformedContent,
        confidence: transformedContent.perspectiveShift,
        metadata: {
          originalLength: content.length,
          transformedLength: transformedContent.text.length,
          changesCount: transformedContent.changes.length,
          factuallyAccurate: accuracyCheck.accurate,
        },
      };
    } catch (error: any) {
      console.error('Content transformation failed:', error);
      return {
        success: false,
        data: null,
        confidence: 0,
        metadata: { error: error.message },
      };
    }
  }

  /**
   * Transform content to opposite perspective
   */
  async transformPerspective(
    content: string,
    biasAnalysis: BiasAnalysis,
    options: ContentTransformInput['options'] = {}
  ): Promise<TransformedContent> {
    const targetPerspective = options.targetPerspective || 'opposite';
    const preserveStyle = options.preserveStyle ?? true;
    const maintainLength = options.maintainLength ?? false;

    const prompt = `Transform the following content to present an ${targetPerspective} perspective.

Original Content:
"""
${content}
"""

Bias Analysis:
${JSON.stringify(biasAnalysis, null, 2)}

Instructions:
1. Shift the perspective to the ${targetPerspective} viewpoint.
2. Provide a nuanced, realistic alternative perspective. Do NOT just write the exact opposite logically (e.g., "X is good" -> "X is bad"). Instead, reframe the narrative thoughtfully.
3. Maintain all factual claims - DO NOT change facts.
4. Change tone, framing, word choice, and emphasis to reflect the new perspective.
5. ${preserveStyle ? 'Preserve the writing style' : 'Adapt the writing style'}
6. ${maintainLength ? 'Keep similar length' : 'Length can vary'}
${options.customPerspective ? `7. Target perspective: ${options.customPerspective}` : ''}

Provide the transformed content and document all changes in JSON format:
{
  "text": "transformed content here",
  "changes": [
    {
      "original": "original phrase",
      "transformed": "transformed phrase",
      "changeType": "tone|framing|word-choice|emphasis",
      "reason": "explanation of why this change was made"
    }
  ],
  "factualAccuracy": 1.0,
  "perspectiveShift": 0 to 1 (how much the perspective changed),
  "explanation": "Overall explanation of the transformation"
}

Return ONLY the JSON, no additional text.`;

    const response = await this.invokeLLM(prompt);
    return this.parseJSON<TransformedContent>(response);
  }

  /**
   * Verify factual accuracy is maintained
   */
  async verifyFactualAccuracy(
    original: string,
    transformed: string
  ): Promise<{ accurate: boolean; factualErrors: any[]; confidence: number }> {
    const prompt = `Compare the factual claims in the original and transformed content. Verify that all facts remain accurate.

Original Content:
"""
${original}
"""

Transformed Content:
"""
${transformed}
"""

Check if:
1. All factual claims in the original are preserved in the transformed version
2. No new false facts were introduced
3. Numbers, dates, names, and events remain accurate

Return JSON:
{
  "accurate": true|false,
  "factualErrors": [
    {
      "claim": "the factual claim",
      "issue": "what's wrong",
      "severity": "low|medium|high"
    }
  ],
  "confidence": 0 to 1
}

Return ONLY the JSON, no additional text.`;

    const response = await this.invokeLLM(prompt);
    return this.parseJSON(response);
  }

  /**
   * Transform multi-modal content
   */
  async transformMultiModal(
    content: {
      text?: string;
      imageDescriptions?: string[];
      audioTranscripts?: string[];
    },
    biasAnalysis: BiasAnalysis
  ): Promise<{
    text?: string;
    imageDescriptions?: string[];
    audioTranscripts?: string[];
    consistency: number;
  }> {
    const transformedText = content.text
      ? await this.transformPerspective(content.text, biasAnalysis, {})
      : undefined;

    const transformedImages = content.imageDescriptions
      ? await Promise.all(
        content.imageDescriptions.map((desc) =>
          this.transformPerspective(desc, biasAnalysis, {})
        )
      )
      : undefined;

    const transformedAudio = content.audioTranscripts
      ? await Promise.all(
        content.audioTranscripts.map((transcript) =>
          this.transformPerspective(transcript, biasAnalysis, {})
        )
      )
      : undefined;

    // Calculate consistency across modalities
    const consistency = this.calculateMultiModalConsistency([
      transformedText,
      ...(transformedImages || []),
      ...(transformedAudio || []),
    ]);

    return {
      text: transformedText?.text,
      imageDescriptions: transformedImages?.map((t) => t.text),
      audioTranscripts: transformedAudio?.map((t) => t.text),
      consistency,
    };
  }

  /**
   * Calculate consistency across multiple transformed pieces
   */
  private calculateMultiModalConsistency(
    transformedPieces: (TransformedContent | undefined)[]
  ): number {
    const validPieces = transformedPieces.filter((p) => p !== undefined);

    if (validPieces.length === 0) return 0;
    if (validPieces.length === 1) return 1;

    // Average perspective shift should be similar
    const shifts = validPieces.map((p) => p!.perspectiveShift);
    const avgShift = shifts.reduce((a, b) => a + b, 0) / shifts.length;
    const variance =
      shifts.reduce((sum, shift) => sum + Math.pow(shift - avgShift, 2), 0) /
      shifts.length;

    // Lower variance = higher consistency
    return Math.max(0, 1 - variance);
  }
}
