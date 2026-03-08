/**
 * Half-Thought Processor Agent
 * Transforms raw, unstructured input into polished content
 */

import { BaseAgent, AgentInput, AgentOutput } from '../base-agent';
import { bedrockClient } from '@/lib/aws/bedrock';

export type OutputFormat = 'thread' | 'caption' | 'article' | 'script' | 'email' | 'post';

export interface HalfThoughtInput extends AgentInput {
  data: {
    rawInput: string;
    outputFormat: OutputFormat;
    voiceProfile?: VoiceProfile;
  };
}

export interface VoiceProfile {
  vocabulary?: string[];
  sentenceStructure?: 'simple' | 'complex' | 'varied';
  humor?: boolean;
  formality?: number; // 0 to 1
  catchphrases?: string[];
}

export interface PolishedContent {
  text: string;
  format: OutputFormat;
  structure: ContentStructure;
  improvements: Improvement[];
  voicePreservation: number; // 0 to 1
  intent: ContentIntent;
}

export interface ContentIntent {
  mainMessage: string;
  keyPoints: string[];
  tone: string;
  purpose: 'inform' | 'persuade' | 'entertain' | 'inspire' | 'educate';
}

export interface ContentStructure {
  sections: Section[];
  flow: string;
  hooks: string[];
}

export interface Section {
  title?: string;
  content: string;
  type: 'intro' | 'body' | 'conclusion' | 'hook' | 'cta';
}

export interface Improvement {
  original: string;
  enhanced: string;
  type: 'clarity' | 'structure' | 'grammar' | 'flow';
  reason: string;
}

/**
 * Half-Thought Processor Agent
 * Transforms raw thoughts into polished content
 */
export class HalfThoughtProcessorAgent extends BaseAgent {
  constructor() {
    super({
      name: 'half-thought-processor',
      model: 'claude',
      systemPrompt: 'Transforms raw input into polished content'
    });
  }

  /**
   * Execute the agent
   */
  async execute(input: HalfThoughtInput): Promise<AgentOutput> {
    const { rawInput, outputFormat, voiceProfile } = input.data;

    try {
      // Extract intent first
      const intent = await this.extractIntent(rawInput);

      // Process raw input with voice preservation
      const polishedContent = await this.processRawInput(
        rawInput,
        outputFormat,
        voiceProfile,
        intent
      );

      return {
        success: true,
        data: polishedContent,
        confidence: this.calculateConfidence(polishedContent),
        metadata: {
          intent,
          voiceProfile: voiceProfile || null,
        },
      };
    } catch (error: any) {
      console.error('Half-thought processing error:', error);
      return {
        success: false,
        data: null,
        confidence: 0,
        metadata: { error: error.message },
      };
    }
  }

  /**
   * Extract core message and intent from raw input
   */
  async extractIntent(input: string): Promise<ContentIntent> {
    const prompt = `Analyze the following raw input and extract the core message and intent.

Raw Input:
${input}

Identify:
1. The main message or point the author is trying to convey
2. Key supporting points
3. The overall tone (e.g., professional, casual, humorous, serious)
4. The purpose (inform, persuade, entertain, inspire, or educate)

Return a JSON object with this structure:
{
  "mainMessage": "string",
  "keyPoints": ["string"],
  "tone": "string",
  "purpose": "inform|persuade|entertain|inspire|educate"
}`;

    const response = await bedrockClient.invokeFallbackModel(prompt, {
      maxTokens: 1024,
      temperature: 0.3,
    });

    try {
      let jsonStr = response;
      const jsonMatch = response.match(/```(?:json)?\n?([\s\S]*?)```/);
      if (jsonMatch) {
        jsonStr = jsonMatch[1];
      }
      const start = jsonStr.indexOf('{');
      const end = jsonStr.lastIndexOf('}');
      if (start !== -1 && end !== -1 && end > start) {
        jsonStr = jsonStr.substring(start, end + 1);
      }
      return JSON.parse(jsonStr);
    } catch (error) {
      // Fallback intent
      return {
        mainMessage: input.substring(0, 100),
        keyPoints: [],
        tone: 'neutral',
        purpose: 'inform',
      };
    }
  }

  /**
   * Process raw input and generate polished content
   */
  async processRawInput(
    rawInput: string,
    outputFormat: OutputFormat,
    voiceProfile?: VoiceProfile,
    intent?: ContentIntent
  ): Promise<PolishedContent> {
    const formatInstructions = this.getFormatInstructions(outputFormat);
    const voiceInstructions = voiceProfile
      ? this.getVoiceInstructions(voiceProfile)
      : 'Maintain a professional yet approachable tone.';

    const prompt = `Transform the following raw, unstructured input into polished ${outputFormat} content.

Raw Input:
${rawInput}

${intent ? `Core Message: ${intent.mainMessage}\nKey Points: ${intent.keyPoints.join(', ')}\nTone: ${intent.tone}\nPurpose: ${intent.purpose}` : ''}

Format Requirements:
${formatInstructions}

Voice and Style:
${voiceInstructions}

Instructions:
1. Enhance clarity and structure while preserving the author's authentic voice
2. Fix grammar and improve flow
3. Maintain the core message and key points
4. Format according to the specified output format
5. Keep improvements subtle - don't over-polish or change the author's style dramatically

Return a JSON object with this structure:
{
  "text": "the polished content",
  "structure": {
    "sections": [{"title": "optional", "content": "string", "type": "intro|body|conclusion|hook|cta"}],
    "flow": "description of content flow",
    "hooks": ["attention-grabbing elements"]
  },
  "improvements": [
    {"original": "string", "enhanced": "string", "type": "clarity|structure|grammar|flow", "reason": "string"}
  ]
}`;

    const response = await bedrockClient.invokeFallbackModel(prompt, {
      maxTokens: 4096,
      temperature: 0.8,
    });

    try {
      let jsonStr = response;
      const jsonMatch = response.match(/```(?:json)?\n?([\s\S]*?)```/);
      if (jsonMatch) {
        jsonStr = jsonMatch[1];
      }
      const start = jsonStr.indexOf('{');
      const end = jsonStr.lastIndexOf('}');
      if (start !== -1 && end !== -1 && end > start) {
        jsonStr = jsonStr.substring(start, end + 1);
      }
      const parsed = JSON.parse(jsonStr);

      // Calculate voice preservation score
      const voicePreservation = voiceProfile
        ? this.calculateVoicePreservation(rawInput, parsed.text, voiceProfile)
        : 0.8;

      return {
        text: parsed.text,
        format: outputFormat,
        structure: parsed.structure,
        improvements: parsed.improvements || [],
        voicePreservation,
        intent: intent || {
          mainMessage: '',
          keyPoints: [],
          tone: 'neutral',
          purpose: 'inform',
        },
      };
    } catch (error) {
      console.error('Failed to parse polished content:', error);
      // Fallback: return cleaned up raw input
      return {
        text: rawInput.trim(),
        format: outputFormat,
        structure: {
          sections: [{ content: rawInput.trim(), type: 'body' }],
          flow: 'single section',
          hooks: [],
        },
        improvements: [],
        voicePreservation: 1.0,
        intent: intent || {
          mainMessage: '',
          keyPoints: [],
          tone: 'neutral',
          purpose: 'inform',
        },
      };
    }
  }

  /**
   * Get format-specific instructions
   */
  private getFormatInstructions(format: OutputFormat): string {
    const instructions: Record<OutputFormat, string> = {
      thread: `Create a Twitter/X thread format:
- Start with a hook tweet (280 characters max)
- Number each tweet (1/n, 2/n, etc.)
- Keep each tweet under 280 characters
- End with a call-to-action or summary
- Use line breaks for readability`,

      caption: `Create a social media caption:
- Start with an attention-grabbing hook
- Keep it concise (150-300 characters)
- Include 1-2 relevant hashtags at the end
- Use emojis sparingly for emphasis
- End with a question or call-to-action`,

      article: `Create a well-structured article:
- Start with an engaging introduction
- Use clear paragraphs with topic sentences
- Include subheadings for major sections
- Provide examples or evidence for key points
- End with a strong conclusion
- Aim for 500-1000 words`,

      script: `Create a video/audio script:
- Start with a hook (first 5 seconds)
- Use conversational language
- Include [pause] and [emphasis] markers
- Break into clear sections with timestamps
- End with a call-to-action
- Write for spoken delivery, not reading`,

      email: `Create a professional email:
- Start with a clear subject line
- Use a friendly greeting
- Get to the point in the first paragraph
- Use bullet points for multiple items
- Include a clear call-to-action
- End with a professional signature`,

      post: `Create a blog post or long-form content:
- Start with an engaging title and introduction
- Use clear section headings
- Include examples and actionable insights
- Use bullet points and formatting for readability
- End with a summary and next steps
- Aim for 800-1500 words`,
    };

    return instructions[format] || instructions.post;
  }

  /**
   * Get voice preservation instructions
   */
  private getVoiceInstructions(voiceProfile: VoiceProfile): string {
    const parts: string[] = [];

    if (voiceProfile.vocabulary && voiceProfile.vocabulary.length > 0) {
      parts.push(`Use vocabulary similar to: ${voiceProfile.vocabulary.join(', ')}`);
    }

    if (voiceProfile.sentenceStructure) {
      parts.push(`Use ${voiceProfile.sentenceStructure} sentence structures`);
    }

    if (voiceProfile.humor) {
      parts.push('Maintain a humorous, lighthearted tone');
    }

    if (voiceProfile.formality !== undefined) {
      const formalityLevel =
        voiceProfile.formality > 0.7
          ? 'very formal'
          : voiceProfile.formality > 0.4
            ? 'moderately formal'
            : 'casual and conversational';
      parts.push(`Use a ${formalityLevel} tone`);
    }

    if (voiceProfile.catchphrases && voiceProfile.catchphrases.length > 0) {
      parts.push(`Incorporate catchphrases like: ${voiceProfile.catchphrases.join(', ')}`);
    }

    return parts.length > 0
      ? parts.join('\n')
      : 'Maintain the author\'s natural voice and style';
  }

  /**
   * Calculate voice preservation score
   */
  private calculateVoicePreservation(
    original: string,
    polished: string,
    voiceProfile: VoiceProfile
  ): number {
    let score = 0;
    let factors = 0;

    // Check vocabulary overlap
    if (voiceProfile.vocabulary && voiceProfile.vocabulary.length > 0) {
      const polishedLower = polished.toLowerCase();
      const vocabMatches = voiceProfile.vocabulary.filter((word) =>
        polishedLower.includes(word.toLowerCase())
      ).length;
      score += vocabMatches / voiceProfile.vocabulary.length;
      factors++;
    }

    // Check catchphrase preservation
    if (voiceProfile.catchphrases && voiceProfile.catchphrases.length > 0) {
      const polishedLower = polished.toLowerCase();
      const phraseMatches = voiceProfile.catchphrases.filter((phrase) =>
        polishedLower.includes(phrase.toLowerCase())
      ).length;
      score += phraseMatches / voiceProfile.catchphrases.length;
      factors++;
    }

    // Check sentence structure similarity
    if (voiceProfile.sentenceStructure) {
      const originalSentences = original.split(/[.!?]+/).filter((s) => s.trim().length > 0);
      const polishedSentences = polished.split(/[.!?]+/).filter((s) => s.trim().length > 0);

      const originalAvgLength =
        originalSentences.reduce((sum, s) => sum + s.length, 0) / originalSentences.length;
      const polishedAvgLength =
        polishedSentences.reduce((sum, s) => sum + s.length, 0) / polishedSentences.length;

      const lengthSimilarity = 1 - Math.abs(originalAvgLength - polishedAvgLength) / originalAvgLength;
      score += Math.max(0, lengthSimilarity);
      factors++;
    }

    // Default score if no factors
    if (factors === 0) {
      return 0.8;
    }

    return score / factors;
  }

  /**
   * Calculate confidence score
   */
  private calculateConfidence(content: PolishedContent): number {
    let confidence = 0.7; // Base confidence

    // Increase confidence if improvements were made
    if (content.improvements.length > 0) {
      confidence += 0.1;
    }

    // Increase confidence if structure is well-defined
    if (content.structure.sections.length > 1) {
      confidence += 0.1;
    }

    // Increase confidence if voice preservation is high
    if (content.voicePreservation > 0.7) {
      confidence += 0.1;
    }

    return Math.min(1.0, confidence);
  }
}
