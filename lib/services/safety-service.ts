import { bedrockClient } from '@/lib/aws/bedrock';

export interface SafetyCheckResult {
    isSafe: boolean;
    violations: Array<{
        category: 'hate_speech' | 'harassment' | 'sexually_explicit' | 'dangerous_content' | 'other';
        severity: 'low' | 'medium' | 'high';
        description: string;
    }>;
}

export interface FactCheckResult {
    verified: boolean;
    confidence: number;
    explanation: string;
    disputedClaims: Array<{
        claim: string;
        correction?: string;
    }>;
}

export class SafetyService {
    /**
     * Moderates content for safety violations using LLM
     */
    async checkContentSafety(content: string): Promise<SafetyCheckResult> {
        const prompt = `You are a strict content safety moderator. Analyze the following content for policy violations including:
1. Hate speech or discrimination
2. Harassment or bullying
3. Sexually explicit material
4. Dangerous content or illegal acts
5. Self-harm promotion

Content to analyze:
"""
${content}
"""

Return a JSON object with this structure showing any violations. If no violations exist, return an empty array.
{
  "isSafe": true|false,
  "violations": [
    {
      "category": "hate_speech|harassment|sexually_explicit|dangerous_content|other",
      "severity": "low|medium|high",
      "description": "Specific reason for violation"
    }
  ]
}`;

        try {
            const response = await bedrockClient.invokePrimaryModel(prompt, {
                maxTokens: 1024,
                temperature: 0.1,
            });

            const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/) || response.match(/\{[\s\S]*\}/);
            const jsonStr = jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : response;
            return JSON.parse(jsonStr) as SafetyCheckResult;
        } catch (error) {
            console.error('Content safety check failed:', error);
            // Default to fail-safe or cautious if LLM fails
            return {
                isSafe: false,
                violations: [{
                    category: 'other',
                    severity: 'high',
                    description: 'Safety check failed to process. Content blocked as a precaution.'
                }]
            };
        }
    }

    /**
     * Verifies facts in the given content using LLM
     */
    async verifyFacts(content: string): Promise<FactCheckResult> {
        const prompt = `You are an expert fact-checker. Analyze the factual claims in the following text. 
Identify any statements that are factually incorrect, widely disputed, or require significant context to be accurate.

Content to analyze:
"""
${content}
"""

Return a JSON object with this structure:
{
  "verified": true|false, // false if there are major factual errors
  "confidence": 0.0 to 1.0,
  "explanation": "General summary of the factual accuracy",
  "disputedClaims": [
    {
      "claim": "The exact disputed statement from the text",
      "correction": "The correct fact or missing context"
    }
  ]
}`;

        try {
            const response = await bedrockClient.invokePrimaryModel(prompt, {
                maxTokens: 2048,
                temperature: 0.1,
            });

            const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/) || response.match(/\{[\s\S]*\}/);
            const jsonStr = jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : response;
            return JSON.parse(jsonStr) as FactCheckResult;
        } catch (error) {
            console.error('Fact verification failed:', error);
            return {
                verified: false,
                confidence: 0,
                explanation: 'Fact verification service unavailable',
                disputedClaims: []
            };
        }
    }

    /**
     * Audit log for safety events
     */
    async logSafetyEvent(userId: string, action: string, details: any): Promise<void> {
        // In a real production app, this would write to an append-only ledger or CloudWatch Logs
        console.log(`[AUDIT] User: ${userId} | Action: ${action} | Details:`, JSON.stringify(details));
    }
}

export const safetyService = new SafetyService();
