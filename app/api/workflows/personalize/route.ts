/**
 * POST /api/workflows/personalize
 * Generate personalized content for different platforms and audiences
 */

import { NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import { agentOrchestrator } from '@/lib/agents/orchestrator';
import { workflowExecutionModel } from '@/lib/db/models';
import { createSuccessResponse, createErrorResponse } from '@/lib/api/middleware';
import { WorkflowRequest, Platform } from '@/lib/types';

async function handler(request: NextRequest) {
  try {
    const user = (request as any).user;
    const body = await request.json();

    const { sourceContent, audience, platforms } = body;

    if (!sourceContent) {
      return createErrorResponse('MISSING_CONTENT', 'Source content is required', 400);
    }

    if (!platforms || platforms.length === 0) {
      return createErrorResponse(
        'MISSING_PLATFORMS',
        'At least one platform must be specified',
        400
      );
    }

    // Validate platforms
    const validPlatforms: Platform[] = [
      'twitter',
      'linkedin',
      'instagram',
      'tiktok',
      'blog',
      'email',
    ];
    const invalidPlatforms = platforms.filter(
      (p: string) => !validPlatforms.includes(p as Platform)
    );

    if (invalidPlatforms.length > 0) {
      return createErrorResponse(
        'INVALID_PLATFORMS',
        `Invalid platforms: ${invalidPlatforms.join(', ')}`,
        400
      );
    }

    // Create workflow execution record
    let executionId = 'dev-execution-id';
    const isDev = process.env.NODE_ENV?.trim() === 'development' || !process.env.AWS_ACCESS_KEY_ID;

    if (!isDev) {
      const execution = await workflowExecutionModel.create({
        userId: user.userId,
        workflowType: 'personalize',
        input: { sourceContent, audience, platforms },
      });
      executionId = execution.id;

      // Update status to running
      await workflowExecutionModel.updateStatus(executionId, 'running');
    }

    // Prepare workflow request
    const workflowRequest: WorkflowRequest = {
      userId: user.userId,
      workflowType: 'personalize',
      input: { sourceContent, audience, platforms },
      parameters: { audience, platforms },
    };

    // Execute workflow
    const result = await agentOrchestrator.executeWorkflow(workflowRequest);

    if (result.success) {
      if (!isDev) {
        // Complete workflow execution
        await workflowExecutionModel.complete(executionId, result.output);
      }

      // Format output for multiple platforms
      const formattedOutput = formatPersonalizedOutput(result.output, platforms);

      return createSuccessResponse(
        {
          executionId: executionId,
          platforms: formattedOutput,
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
        'Failed to execute personalization workflow',
        500
      );
    }
  } catch (error: any) {
    console.error('Personalization workflow error:', error);
    return createErrorResponse(
      'INTERNAL_ERROR',
      error.message || 'Internal server error',
      500
    );
  }
}

/**
 * Format personalized output for response
 */
function formatPersonalizedOutput(output: any, platforms: Platform[]) {
  // If output is a Map, convert to object
  if (output instanceof Map) {
    const result: Record<string, any> = {};
    for (const [platform, content] of output.entries()) {
      result[platform] = content;
    }
    return result;
  }

  // If output is already formatted, return as is
  if (typeof output === 'object' && output !== null) {
    return output;
  }

  // Fallback: create structure for each platform
  const result: Record<string, any> = {};
  platforms.forEach((platform) => {
    result[platform] = {
      text: output?.text || output,
      platform,
      metadata: output?.metadata || {},
    };
  });

  return result;
}

export const POST = requireAuth(handler);
