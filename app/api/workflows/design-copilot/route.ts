/**
 * POST /api/workflows/design-copilot
 * Get design suggestions and brand compliance validation
 */

import { NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import { agentOrchestrator } from '@/lib/agents/orchestrator';
import { workflowExecutionModel } from '@/lib/db/models';
import { createSuccessResponse, createErrorResponse } from '@/lib/api/middleware';
import { WorkflowRequest } from '@/lib/types';
import { BrandGuidelines } from '@/lib/agents/specialized/design-copilot';

async function handler(request: NextRequest) {
  try {
    const user = (request as any).user;
    const body = await request.json();

    const { content, brandGuidelines, action, context, design } = body;

    // Validate action
    const validActions = ['suggest-layouts', 'suggest-colors', 'suggest-copy', 'validate-compliance'];
    if (!action || !validActions.includes(action)) {
      return createErrorResponse(
        'INVALID_ACTION',
        `Action must be one of: ${validActions.join(', ')}`,
        400
      );
    }

    // Validate required fields based on action
    if (action === 'suggest-layouts' && !content) {
      return createErrorResponse('MISSING_CONTENT', 'Content is required for layout suggestions', 400);
    }

    if (action === 'suggest-copy' && !context) {
      return createErrorResponse('MISSING_CONTEXT', 'Context is required for copy suggestions', 400);
    }

    if (action === 'validate-compliance') {
      if (!design) {
        return createErrorResponse('MISSING_DESIGN', 'Design is required for compliance validation', 400);
      }
      if (!brandGuidelines) {
        return createErrorResponse(
          'MISSING_GUIDELINES',
          'Brand guidelines are required for compliance validation',
          400
        );
      }
    }

    // Create workflow execution record
    let executionId = 'dev-execution-id';
    const isDev = process.env.NODE_ENV?.trim() === 'development' || !process.env.AWS_ACCESS_KEY_ID;

    if (!isDev) {
      const execution = await workflowExecutionModel.create({
        userId: user.userId,
        workflowType: 'design-copilot',
        input: { content, brandGuidelines, action, context, design },
      });
      executionId = execution.id;

      // Update status to running
      await workflowExecutionModel.updateStatus(executionId, 'running');
    }

    // Prepare workflow request
    const workflowRequest: WorkflowRequest = {
      userId: user.userId,
      workflowType: 'design-copilot',
      input: { content, brandGuidelines, action, context, design },
      parameters: { action },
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
          action,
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
        'Failed to execute design co-pilot workflow',
        500
      );
    }
  } catch (error: any) {
    console.error('Design co-pilot workflow error:', error);
    return createErrorResponse(
      'INTERNAL_ERROR',
      error.message || 'Internal server error',
      500
    );
  }
}

export const POST = requireAuth(handler);
