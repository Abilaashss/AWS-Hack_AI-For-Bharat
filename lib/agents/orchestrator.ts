/**
 * Agent Orchestrator
 * Coordinates multi-agent workflows using Claude Opus 4.5
 */

import { bedrockClient } from '@/lib/aws/bedrock';
import { agentRegistry } from './registry';
import { BaseAgent, AgentInput, AgentOutput } from './base-agent';
import { WorkflowRequest, WorkflowResult, WorkflowMetadata, AgentExecution } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';
import './init'; // Initialize agents on module load

export interface SubTask {
  id: string;
  type: string;
  agentName: string;
  input: any;
  dependencies: string[];
  priority: number;
}

export class AgentOrchestrator {
  private agentTrace: AgentExecution[] = [];

  /**
   * Execute a workflow with multiple agents
   */
  async executeWorkflow(request: WorkflowRequest): Promise<WorkflowResult> {
    const startTime = Date.now();
    this.agentTrace = [];

    try {
      // Decompose task into subtasks
      const subtasks = await this.decomposeTask(request);

      // Execute subtasks in order (respecting dependencies)
      const results = await this.executeSubtasks(subtasks);

      // Aggregate results
      const output = await this.aggregateResults(results, request);

      const executionTime = Date.now() - startTime;
      const tokensUsed = this.calculateTotalTokens();

      const metadata: WorkflowMetadata = {
        executionTime,
        tokensUsed,
        confidence: this.calculateAverageConfidence(),
      };

      return {
        success: true,
        output,
        metadata,
        agentTrace: this.agentTrace,
      };
    } catch (error: any) {
      console.error('Workflow execution failed:', error);

      const executionTime = Date.now() - startTime;
      const tokensUsed = this.calculateTotalTokens();

      return {
        success: false,
        output: null,
        metadata: {
          executionTime,
          tokensUsed,
          confidence: 0,
        },
        agentTrace: this.agentTrace,
      };
    }
  }

  /**
   * Decompose complex task into subtasks
   */
  async decomposeTask(request: WorkflowRequest): Promise<SubTask[]> {
    // For core hackathon workflows, use predefined deterministic pipelines to avoid LLM hallucinations
    const predefinedPipelines: Record<string, SubTask[]> = {
      'perspective-shift': [
        {
          id: 'step-1-sentiment',
          type: 'analyze',
          agentName: 'sentiment-analyzer',
          input: request.input,
          dependencies: [],
          priority: 1
        },
        {
          id: 'step-2-transform',
          type: 'transform',
          agentName: 'content-transformer',
          input: {
            content: request.input.content,
            options: request.input.options
          },
          dependencies: ['step-1-sentiment'],
          priority: 2
        }
      ],
      'half-thought': [
        {
          id: 'step-1-polish',
          type: 'polish',
          agentName: 'half-thought-processor',
          input: request.input,
          dependencies: [],
          priority: 1
        }
      ],
      'personalize': [
        {
          id: 'step-1-personalize',
          type: 'personalize',
          agentName: 'content-generator',
          input: request.input,
          dependencies: [],
          priority: 1
        }
      ],
      'design-copilot': [
        {
          id: 'step-1-design',
          type: 'design',
          agentName: 'design-copilot',
          input: request.input,
          dependencies: [],
          priority: 1
        }
      ]
    };

    if (predefinedPipelines[request.workflowType]) {
      return predefinedPipelines[request.workflowType];
    }

    const prompt = `You are a task decomposition expert. Given a workflow request, break it down into subtasks that can be executed by specialized agents.

Available agents:
- sentiment-analyzer: Analyzes content for bias and emotional triggers
- content-transformer: Transforms content to opposite perspectives
- content-generator: Generates personalized content for different platforms
- half-thought-processor: Transforms raw input into polished content
- design-copilot: Provides design suggestions and brand compliance

Decompose this workflow into subtasks. Return a JSON array of subtasks with the following structure:
[
  {
    "id": "unique-id",
    "type": "task-type",
    "agentName": "agent-name",
    "input": {},
    "dependencies": ["subtask-id"],
    "priority": 1
  }
]

Return ONLY the JSON array, no additional text.`;

    const response = await bedrockClient.invokePrimaryModel(prompt, {
      maxTokens: 2048,
      temperature: 0.3,
    });

    try {
      // First try to parse the entire response in case it's clean JSON
      try {
        return JSON.parse(response.trim());
      } catch (e) {
        // Fallback: extract the JSON array matching the first '[' to the last ']'
        const startIdx = response.indexOf('[');
        const endIdx = response.lastIndexOf(']');
        if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
          return JSON.parse(response.substring(startIdx, endIdx + 1));
        }
        throw e;
      }
    } catch (error) {
      console.error('Failed to parse subtasks:', response);
      // Fallback: create a simple subtask based on workflow type
      return this.createFallbackSubtasks(request);
    }
  }

  /**
   * Create fallback subtasks when decomposition fails
   */
  private createFallbackSubtasks(request: WorkflowRequest): SubTask[] {
    const subtaskId = uuidv4();

    const agentMap: Record<string, string> = {
      'perspective-shift': 'sentiment-analyzer',
      'personalize': 'content-generator',
      'half-thought': 'half-thought-processor',
      'design-copilot': 'design-copilot',
    };

    return [
      {
        id: subtaskId,
        type: request.workflowType,
        agentName: agentMap[request.workflowType] || 'content-generator',
        input: request.input,
        dependencies: [],
        priority: 1,
      },
    ];
  }

  /**
   * Execute subtasks in order
   */
  private async executeSubtasks(subtasks: SubTask[]): Promise<Map<string, AgentOutput>> {
    const results = new Map<string, AgentOutput>();
    const sortedSubtasks = this.sortSubtasksByDependencies(subtasks);

    for (const subtask of sortedSubtasks) {
      const agent = agentRegistry.get(subtask.agentName);

      if (!agent) {
        console.warn(`Agent not found: ${subtask.agentName}, skipping subtask`);
        continue;
      }

      // Prepare input with dependency results
      const input: AgentInput = {
        subtaskId: subtask.id,
        data: subtask.input,
        context: this.getDependencyResults(subtask.dependencies, results),
      };

      // Execute agent
      const startTime = Date.now();
      const output = await agent.execute(input);
      const executionTime = Date.now() - startTime;

      // Record execution
      const execution = agent.createExecution(input, output, executionTime);
      this.agentTrace.push(execution);

      // Store result
      results.set(subtask.id, output);
    }

    return results;
  }

  /**
   * Sort subtasks by dependencies (topological sort)
   */
  private sortSubtasksByDependencies(subtasks: SubTask[]): SubTask[] {
    const sorted: SubTask[] = [];
    const visited = new Set<string>();

    const visit = (subtask: SubTask) => {
      if (visited.has(subtask.id)) return;

      // Visit dependencies first
      for (const depId of subtask.dependencies) {
        const dep = subtasks.find((s) => s.id === depId);
        if (dep) visit(dep);
      }

      visited.add(subtask.id);
      sorted.push(subtask);
    };

    subtasks.forEach(visit);
    return sorted;
  }

  /**
   * Get results from dependency subtasks
   */
  private getDependencyResults(
    dependencies: string[],
    results: Map<string, AgentOutput>
  ): any {
    const depResults: Record<string, any> = {};

    for (const depId of dependencies) {
      const result = results.get(depId);
      if (result) {
        depResults[depId] = result.data;
      }
    }

    return depResults;
  }

  /**
   * Aggregate results from multiple agents
   */
  private async aggregateResults(
    results: Map<string, AgentOutput>,
    request: WorkflowRequest
  ): Promise<any> {
    // For core workflows, return deterministic, structured output rather than relying on another LLM pass
    if (request.workflowType === 'perspective-shift') {
      const sentimentResult = results.get('step-1-sentiment')?.data;
      const transformResult = results.get('step-2-transform')?.data;

      return {
        biasAnalysis: sentimentResult,
        perspectiveShift: transformResult,
        text: transformResult?.text || "No transformation available.",
        explanation: transformResult?.explanation || "Perspective shift completed."
      };
    }

    if (request.workflowType === 'half-thought') {
      return results.get('step-1-polish')?.data;
    }

    if (request.workflowType === 'personalize') {
      return results.get('step-1-personalize')?.data;
    }

    if (request.workflowType === 'design-copilot') {
      return results.get('step-1-design')?.data;
    }

    // Convert results to array
    const resultArray = Array.from(results.values());

    if (resultArray.length === 0) {
      return null;
    }

    if (resultArray.length === 1) {
      return resultArray[0].data;
    }

    // Use Claude to aggregate multiple results for unknown workflows
    const prompt = `Aggregate the following results from multiple agents into a coherent final output.

Workflow Type: ${request.workflowType}

Results:
${JSON.stringify(resultArray.map((r) => r.data), null, 2)}

Provide a unified, coherent output that combines all the results. Return as JSON.`;

    const response = await bedrockClient.invokePrimaryModel(prompt, {
      maxTokens: 4096,
      temperature: 0.5,
    });

    try {
      // First try to parse the entire response
      try {
        return JSON.parse(response.trim());
      } catch (e) {
        // Fallback: attempt to find the boundaries of a JSON object or array
        const objStart = response.indexOf('{');
        const objEnd = response.lastIndexOf('}');
        const arrStart = response.indexOf('[');
        const arrEnd = response.lastIndexOf(']');

        let extractedJson = '';
        if (objStart !== -1 && objEnd !== -1 && objEnd > objStart) {
          extractedJson = response.substring(objStart, objEnd + 1);
        } else if (arrStart !== -1 && arrEnd !== -1 && arrEnd > arrStart) {
          extractedJson = response.substring(arrStart, arrEnd + 1);
        }

        if (extractedJson) {
          return JSON.parse(extractedJson);
        }
        throw e;
      }
    } catch (error) {
      // If aggregation fails, return the last result
      return resultArray[resultArray.length - 1].data;
    }
  }

  /**
   * Calculate total tokens used
   */
  private calculateTotalTokens(): number {
    return this.agentTrace.reduce((total, execution) => {
      const executionTokens = execution.llmCalls.reduce(
        (sum, call) => sum + call.tokens.input + call.tokens.output,
        0
      );
      return total + executionTokens;
    }, 0);
  }

  /**
   * Calculate average confidence
   */
  private calculateAverageConfidence(): number {
    if (this.agentTrace.length === 0) return 0;

    const totalConfidence = this.agentTrace.reduce(
      (sum, execution) => sum + execution.confidence,
      0
    );

    return totalConfidence / this.agentTrace.length;
  }
}

// Singleton instance
export const agentOrchestrator = new AgentOrchestrator();
