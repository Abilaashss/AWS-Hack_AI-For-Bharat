/**
 * Specialized Agents Index
 * Exports all specialized agent implementations
 */

export { SentimentAnalyzerAgent } from './sentiment-analyzer';
export type { SentimentAnalysisInput, SentimentAnalysisOutput } from './sentiment-analyzer';

export { ContentTransformerAgent } from './content-transformer';
export type { ContentTransformInput } from './content-transformer';

export { ContentGeneratorAgent } from './content-generator';
export type { ContentGeneratorInput, GeneratedContent } from './content-generator';

export { HalfThoughtProcessorAgent } from './half-thought-processor';
export type { HalfThoughtInput, PolishedContent, VoiceProfile, OutputFormat } from './half-thought-processor';

export { DesignCopilotAgent } from './design-copilot';
export type { 
  DesignCopilotInput, 
  BrandGuidelines, 
  LayoutSuggestion, 
  ColorScheme, 
  CopySuggestion,
  ComplianceReport 
} from './design-copilot';

// Initialize and register all agents
import { agentRegistry } from '../registry';
import { SentimentAnalyzerAgent } from './sentiment-analyzer';
import { ContentTransformerAgent } from './content-transformer';
import { ContentGeneratorAgent } from './content-generator';
import { HalfThoughtProcessorAgent } from './half-thought-processor';
import { DesignCopilotAgent } from './design-copilot';

/**
 * Register all specialized agents
 */
export function registerAllAgents(): void {
  agentRegistry.register('sentiment-analyzer', new SentimentAnalyzerAgent());
  agentRegistry.register('content-transformer', new ContentTransformerAgent());
  agentRegistry.register('content-generator', new ContentGeneratorAgent());
  agentRegistry.register('half-thought-processor', new HalfThoughtProcessorAgent());
  agentRegistry.register('design-copilot', new DesignCopilotAgent());

  console.log('✓ All specialized agents registered');
}
