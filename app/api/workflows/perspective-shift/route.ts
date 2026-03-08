/**
 * POST /api/workflows/perspective-shift
 * Transform content to show opposite perspectives
 */

import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import { agentOrchestrator } from '@/lib/agents/orchestrator';
import { workflowExecutionModel } from '@/lib/db/models';
import { createSuccessResponse, createErrorResponse } from '@/lib/api/middleware';
import { WorkflowRequest } from '@/lib/types';

async function handler(request: NextRequest) {
  try {
    const user = (request as any).user;
    const body = await request.json();

    const { content, options } = body;

    if (!content) {
      return createErrorResponse('MISSING_CONTENT', 'Content is required', 400);
    }

    // Create workflow execution record
    let executionId = 'dev-execution-id';
    const isDev = process.env.NODE_ENV?.trim() === 'development' || !process.env.AWS_ACCESS_KEY_ID;

    if (!isDev) {
      const execution = await workflowExecutionModel.create({
        userId: user.userId,
        workflowType: 'perspective-shift',
        input: { content, options },
      });
      executionId = execution.id;

      // Update status to running
      await workflowExecutionModel.updateStatus(executionId, 'running');
    }

    // Prepare workflow request
    const workflowRequest: WorkflowRequest = {
      userId: user.userId,
      workflowType: 'perspective-shift',
      input: { content, options },
      parameters: options || {},
    };

    // Execute workflow
    const result = await agentOrchestrator.executeWorkflow(workflowRequest);

    if (result.success) {
      if (!isDev) {
        // Complete workflow execution
        await workflowExecutionModel.complete(executionId, result.output);
      }

      return createSuccessResponse(
        {
          executionId: executionId,
          result: result.output,
          metadata: result.metadata,
        },
        200
      );
    } else {
      if (!isDev) {
        // Fail workflow execution
        await workflowExecutionModel.fail(executionId, 'Workflow execution failed');
      }

      return createErrorResponse(
        'WORKFLOW_FAILED',
        'Failed to execute perspective-shift workflow',
        500
      );
    }
  } catch (error: any) {
    console.error('Perspective-shift workflow error:', error);
    return createErrorResponse(
      'INTERNAL_ERROR',
      error.message || 'Internal server error',
      500
    );
  }
}

export const POST = requireAuth(handler);
