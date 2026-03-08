/**
 * AWS Bedrock Client
 * Handles LLM interactions through AWS Bedrock
 */

import {
  BedrockRuntimeClient,
  ConverseCommand,
  ConverseCommandInput,
} from '@aws-sdk/client-bedrock-runtime';
import { bedrockConfig } from '@/lib/config/aws';

export class BedrockClient {
  private client: BedrockRuntimeClient;

  constructor() {
    this.client = new BedrockRuntimeClient({
      region: bedrockConfig.region,
      credentials: bedrockConfig.credentials,
    });
  }

  /**
   * Invoke primary model through Bedrock
   */
  async invokePrimaryModel(prompt: string, options?: {
    maxTokens?: number;
    temperature?: number;
    systemPrompt?: string;
    images?: { format: 'png' | 'jpeg' | 'webp' | 'gif'; bytes: Uint8Array }[];
  }): Promise<string> {

    const messageContent: any[] = [];
    if (options?.images && options.images.length > 0) {
      options.images.forEach(img => {
        messageContent.push({
          image: {
            format: img.format,
            source: { bytes: img.bytes }
          }
        });
      });
    }
    messageContent.push({ text: prompt });

    const input: ConverseCommandInput = {
      modelId: bedrockConfig.models.claude,
      messages: [
        {
          role: 'user',
          content: messageContent,
        },
      ],
      system: options?.systemPrompt ? [{ text: options.systemPrompt }] : undefined,
      inferenceConfig: {
        maxTokens: options?.maxTokens || 4096,
        temperature: options?.temperature || 0.7,
      },
    };

    try {
      const command = new ConverseCommand(input);
      const response = await this.client.send(command);

      if (response.output?.message?.content && response.output.message.content.length > 0) {
        return response.output.message.content[0].text || '';
      }
      return '';
    } catch (error) {
      console.error('Error invoking model via Converse API:', error);
      throw new Error('Failed to invoke model');
    }
  }

  /**
   * Invoke fallback model through Bedrock
   */
  async invokeFallbackModel(prompt: string, options?: {
    maxTokens?: number;
    temperature?: number;
  }): Promise<string> {
    const input: ConverseCommandInput = {
      modelId: bedrockConfig.models.gemini,
      messages: [
        {
          role: 'user',
          content: [{ text: prompt }],
        },
      ],
      inferenceConfig: {
        maxTokens: options?.maxTokens || 4096,
        temperature: options?.temperature || 0.7,
      },
    };

    try {
      const command = new ConverseCommand(input);
      const response = await this.client.send(command);

      if (response.output?.message?.content && response.output.message.content.length > 0) {
        return response.output.message.content[0].text || '';
      }
      return '';
    } catch (error) {
      console.error('Error invoking fallback model:', error);
      throw new Error('Failed to invoke fallback model');
    }
  }

  /**
   * Stream response from primary model
   */
  async streamPrimaryModel(
    prompt: string,
    onChunk: (chunk: string) => void,
    options?: {
      maxTokens?: number;
      temperature?: number;
      systemPrompt?: string;
    }
  ): Promise<void> {
    // Note: Streaming implementation would use ConverseStreamCommand
    // For now, we'll use the regular invoke and call onChunk once
    const response = await this.invokePrimaryModel(prompt, options);
    onChunk(response);
  }
}

// Singleton instance
export const bedrockClient = new BedrockClient();
