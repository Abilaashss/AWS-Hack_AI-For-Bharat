/**
 * Sentiment Analysis Agent
 * Analyzes content for bias, emotional triggers, and perspective indicators
 */

import { BaseAgent, AgentConfig, AgentInput, AgentOutput } from '../base-agent';
import { BiasAnalysis, BiasVector, EmotionalTrigger } from '@/lib/types';

export interface SentimentAnalysisInput {
  content: string;
}

export interface SentimentAnalysisOutput {
  biasAnalysis: BiasAnalysis;
  emotionalTriggers: EmotionalTrigger[];
  perspectiveAnalysis: {
    primaryPerspective: string;
    alternativePerspectives: string[];
    framingTechniques: string[];
    assumptions: string[];
  };
}

export class SentimentAnalyzerAgent extends BaseAgent {
  constructor() {
    super({
      name: 'sentiment-analyzer',
      model: 'titan',
      temperature: 0.3,
      systemPrompt: `You are an expert sentiment and bias analyzer. Your role is to:
1. Identify bias vectors in content (political, economic, social)
2. Detect emotional triggers and their intensity
3. Analyze perspective and framing techniques
4. Provide objective, evidence-based analysis

Always return structured JSON responses.`,
    });
  }

  async execute(input: AgentInput): Promise<AgentOutput> {
    const { content } = input.data as SentimentAnalysisInput;

    try {
      // Analyze bias
      const biasAnalysis = await this.analyzeBias(content);

      // Identify emotional triggers
      const emotionalTriggers = await this.identifyTriggers(content);

      // Detect perspective
      const perspectiveAnalysis = await this.detectPerspective(content);

      const output: SentimentAnalysisOutput = {
        biasAnalysis,
        emotionalTriggers,
        perspectiveAnalysis,
      };

      return {
        success: true,
        data: output,
        confidence: biasAnalysis.confidence,
        metadata: {
          contentLength: content.length,
          triggersFound: emotionalTriggers.length,
        },
      };
    } catch (error: any) {
      console.error('Sentiment analysis failed:', error);
      return {
        success: false,
        data: null,
        confidence: 0,
        metadata: { error: error.message },
      };
    }
  }

  /**
   * Analyze content for bias vectors
   */
  async analyzeBias(content: string): Promise<BiasAnalysis> {
    const prompt = `Analyze the following content for bias. Identify bias vectors across different dimensions.

Content:
"""
${content}
"""

Provide a detailed bias analysis in the following JSON format:
{
  "biasVectors": [
    {
      "dimension": "political|economic|social|cultural",
      "direction": -1 to 1 (negative = left/progressive, positive = right/conservative),
      "strength": 0 to 1,
      "evidence": ["quote or phrase from content"]
    }
  ],
  "overallBias": "left|right|neutral|mixed",
  "confidence": 0 to 1,
  "explanation": "Brief explanation of the bias analysis"
}

Return ONLY the JSON, no additional text.`;

    const response = await this.invokeLLM(prompt);
    return this.parseJSON<BiasAnalysis>(response);
  }

  /**
   * Identify emotional triggers in content
   */
  async identifyTriggers(content: string): Promise<EmotionalTrigger[]> {
    const prompt = `Identify emotional triggers in the following content.

Content:
"""
${content}
"""

For each emotional trigger, provide:
- The specific text that triggers the emotion
- The emotion type (fear, anger, joy, sadness, disgust, surprise)
- Intensity (0 to 1)
- Context explaining why it's a trigger

Return as JSON array:
[
  {
    "text": "specific phrase",
    "emotion": "fear|anger|joy|sadness|disgust|surprise",
    "intensity": 0 to 1,
    "context": "explanation"
  }
]

Return ONLY the JSON array, no additional text.`;

    const response = await this.invokeLLM(prompt);
    return this.parseJSON<EmotionalTrigger[]>(response);
  }

  /**
   * Detect perspective and framing
   */
  async detectPerspective(content: string): Promise<{
    primaryPerspective: string;
    alternativePerspectives: string[];
    framingTechniques: string[];
    assumptions: string[];
  }> {
    const prompt = `Analyze the perspective and framing of the following content.

Content:
"""
${content}
"""

Identify:
1. Primary perspective (the main viewpoint presented)
2. Alternative perspectives (other viewpoints that could be taken)
3. Framing techniques used (how the content shapes perception)
4. Underlying assumptions (what the content assumes to be true)

Return as JSON:
{
  "primaryPerspective": "description",
  "alternativePerspectives": ["perspective 1", "perspective 2"],
  "framingTechniques": ["technique 1", "technique 2"],
  "assumptions": ["assumption 1", "assumption 2"]
}

Return ONLY the JSON, no additional text.`;

    const response = await this.invokeLLM(prompt);
    return this.parseJSON(response);
  }
}
