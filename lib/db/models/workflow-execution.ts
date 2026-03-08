/**
 * Workflow Execution Model
 * Handles workflow execution data operations in DynamoDB
 */

import { v4 as uuidv4 } from 'uuid';
import { dynamoDBService } from '@/lib/aws/dynamodb';
import { dynamoDBConfig } from '@/lib/config/aws';
import { AgentExecution, LLMCall } from '@/lib/types';

export interface WorkflowExecution {
  id: string;
  userId: string;
  workflowType: 'perspective-shift' | 'personalize' | 'half-thought' | 'design-copilot';
  status: 'pending' | 'running' | 'completed' | 'failed';
  input: any;
  output?: any;
  agentTrace: AgentExecution[];
  error?: string;
  startedAt: Date;
  completedAt?: Date;
  duration?: number;
}

export class WorkflowExecutionModel {
  private tableName = dynamoDBConfig.tables.workflowExecutions;

  /**
   * Create new workflow execution
   */
  async create(data: {
    userId: string;
    workflowType: WorkflowExecution['workflowType'];
    input: any;
  }): Promise<WorkflowExecution> {
    const now = new Date();

    const execution: WorkflowExecution = {
      id: uuidv4(),
      userId: data.userId,
      workflowType: data.workflowType,
      status: 'pending',
      input: data.input,
      agentTrace: [],
      startedAt: now,
    };

    await dynamoDBService.put(this.tableName, execution);
    return execution;
  }

  /**
   * Find workflow execution by ID
   */
  async findById(id: string): Promise<WorkflowExecution | null> {
    const result = await dynamoDBService.get(this.tableName, { id });
    return result as WorkflowExecution | null;
  }

  /**
   * Find all workflow executions by user ID
   */
  async findByUserId(userId: string, limit?: number): Promise<WorkflowExecution[]> {
    const results = await dynamoDBService.query(
      this.tableName,
      'userId = :userId',
      { ':userId': userId },
      {
        indexName: 'userId-startedAt-index',
        scanIndexForward: false,
        limit,
      }
    );

    return results as WorkflowExecution[];
  }

  /**
   * Update workflow execution status
   */
  async updateStatus(
    id: string,
    status: WorkflowExecution['status'],
    error?: string
  ): Promise<WorkflowExecution> {
    const updates: any = { status };

    if (status === 'completed' || status === 'failed') {
      const execution = await this.findById(id);
      if (execution) {
        updates.completedAt = new Date();
        updates.duration = updates.completedAt.getTime() - execution.startedAt.getTime();
      }
    }

    if (error) {
      updates.error = error;
    }

    const updatedExecution = await dynamoDBService.update(this.tableName, { id }, updates);
    return updatedExecution as WorkflowExecution;
  }

  /**
   * Add agent execution to trace
   */
  async addAgentExecution(
    id: string,
    agentExecution: AgentExecution
  ): Promise<WorkflowExecution> {
    const execution = await this.findById(id);
    if (!execution) {
      throw new Error('Workflow execution not found');
    }

    const updatedExecution = await dynamoDBService.update(this.tableName, { id }, {
      agentTrace: [...execution.agentTrace, agentExecution],
    });

    return updatedExecution as WorkflowExecution;
  }

  /**
   * Set workflow output
   */
  async setOutput(id: string, output: any): Promise<WorkflowExecution> {
    const updatedExecution = await dynamoDBService.update(this.tableName, { id }, {
      output,
    });

    return updatedExecution as WorkflowExecution;
  }

  /**
   * Complete workflow execution
   */
  async complete(id: string, output: any): Promise<WorkflowExecution> {
    await this.setOutput(id, output);
    return this.updateStatus(id, 'completed');
  }

  /**
   * Fail workflow execution
   */
  async fail(id: string, error: string): Promise<WorkflowExecution> {
    return this.updateStatus(id, 'failed', error);
  }

  /**
   * Get workflow statistics for user
   */
  async getStatistics(userId: string): Promise<{
    total: number;
    completed: number;
    failed: number;
    pending: number;
    running: number;
    averageDuration: number;
  }> {
    const executions = await this.findByUserId(userId);

    const stats = {
      total: executions.length,
      completed: executions.filter((e) => e.status === 'completed').length,
      failed: executions.filter((e) => e.status === 'failed').length,
      pending: executions.filter((e) => e.status === 'pending').length,
      running: executions.filter((e) => e.status === 'running').length,
      averageDuration: 0,
    };

    const completedExecutions = executions.filter(
      (e) => e.status === 'completed' && e.duration
    );

    if (completedExecutions.length > 0) {
      const totalDuration = completedExecutions.reduce(
        (sum, e) => sum + (e.duration || 0),
        0
      );
      stats.averageDuration = totalDuration / completedExecutions.length;
    }

    return stats;
  }

  /**
   * Get total tokens used by user
   */
  async getTotalTokensUsed(userId: string): Promise<number> {
    const executions = await this.findByUserId(userId);

    return executions.reduce((total, execution) => {
      const executionTokens = execution.agentTrace.reduce((sum, agent) => {
        const agentTokens = agent.llmCalls.reduce(
          (callSum, call) => callSum + call.tokens.input + call.tokens.output,
          0
        );
        return sum + agentTokens;
      }, 0);
      return total + executionTokens;
    }, 0);
  }

  /**
   * Delete workflow execution
   */
  async delete(id: string): Promise<void> {
    await dynamoDBService.delete(this.tableName, { id });
  }
}

// Singleton instance
export const workflowExecutionModel = new WorkflowExecutionModel();
