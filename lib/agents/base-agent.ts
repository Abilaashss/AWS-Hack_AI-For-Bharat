/**
 * Base Agent Class
 * Foundation for all specialized agents
 */

import { bedrockClient } from '@/lib/aws/bedrock';
import { AgentExecution, LLMCall } from '@/lib/types';

export interface AgentConfig {
  name: string;
  model: 'claude' | 'titan';
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
}

export interface AgentInput {
  subtaskId: string;
  data: any;
  context?: any;
}

export interface AgentOutput {
  success: boolean;
  data: any;
  confidence: number;
  metadata?: any;
}

export abstract class BaseAgent {
  protected config: AgentConfig;
  protected llmCalls: LLMCall[] = [];

  constructor(config: AgentConfig) {
    this.config = {
      temperature: 0.7,
      maxTokens: 4096,
      ...config,
    };
  }

  /**
   * Execute the agent's task
   */
  abstract execute(input: AgentInput): Promise<AgentOutput>;

  /**
   * Invoke LLM with prompt
   */
  protected async invokeLLM(prompt: string, systemPrompt?: string): Promise<string> {
    const startTime = Date.now();

    let response: string;
    const model = this.config.model === 'claude' ? 'claude-3-5-sonnet' : 'titan-premier';

    try {
      if (this.config.model === 'claude') {
        response = await bedrockClient.invokePrimaryModel(prompt, {
          maxTokens: this.config.maxTokens,
          temperature: this.config.temperature,
          systemPrompt: systemPrompt || this.config.systemPrompt,
        });
      } else {
        response = await bedrockClient.invokeFallbackModel(prompt, {
          maxTokens: this.config.maxTokens,
          temperature: this.config.temperature,
        });
      }

      // Record LLM call
      const llmCall: LLMCall = {
        provider: this.config.model === 'claude' ? 'bedrock-claude' : 'bedrock-titan',
        model,
        prompt,
        response,
        tokens: {
          input: this.estimateTokens(prompt),
          output: this.estimateTokens(response),
        },
        latency: Date.now() - startTime,
        timestamp: new Date(),
      };

      this.llmCalls.push(llmCall);

      return response;
    } catch (error) {
      console.error(`Error invoking ${this.config.model}:`, error);
      throw error;
    }
  }

  /**
   * Estimate token count (rough approximation)
   */
  protected estimateTokens(text: string): number {
    return Math.ceil(text.length / 4);
  }

  /**
   * Parse JSON from LLM response
   */
  protected parseJSON<T>(response: string): T {
    try {
      const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[1]);
      }
      return JSON.parse(response);
    } catch (error) {
      console.error('Failed to parse JSON from LLM response:', response);
      throw new Error('Invalid JSON response from LLM');
    }
  }

  /**
   * Create agent execution record
   */
  createExecution(input: AgentInput, output: AgentOutput, executionTime: number): AgentExecution {
    return {
      agentType: this.config.name,
      subtaskId: input.subtaskId,
      input: input.data,
      output: output.data,
      confidence: output.confidence,
      executionTime,
      llmCalls: this.llmCalls,
    };
  }

  /**
   * Reset LLM calls tracking
   */
  resetLLMCalls(): void {
    this.llmCalls = [];
  }
}
