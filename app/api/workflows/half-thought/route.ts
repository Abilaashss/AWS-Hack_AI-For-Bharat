/**
 * POST /api/workflows/half-thought
 * Transform raw thoughts into polished content
 */

import { NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import { agentOrchestrator } from '@/lib/agents/orchestrator';
import { workflowExecutionModel } from '@/lib/db/models';
import { createSuccessResponse, createErrorResponse } from '@/lib/api/middleware';
import { WorkflowRequest } from '@/lib/types';
import { transcribeAudio } from '@/lib/aws/transcribe';
import { OutputFormat } from '@/lib/agents/specialized/half-thought-processor';

async function handler(request: NextRequest) {
  try {
    const user = (request as any).user;
    const contentType = request.headers.get('content-type') || '';

    let rawInput: string;
    let outputFormat: OutputFormat = 'post';
    let voiceProfile: any = undefined;
    let isAudio = false;

    // Handle different input types
    if (contentType.includes('multipart/form-data')) {
      // Audio upload
      const formData = await request.formData();
      const audioFile = formData.get('audio') as File;
      const format = (formData.get('format') as string) || 'post';
      const voiceProfileStr = formData.get('voiceProfile') as string;

      if (!audioFile) {
        return createErrorResponse('MISSING_AUDIO', 'Audio file is required', 400);
      }

      // Validate output format
      const validFormats: OutputFormat[] = ['thread', 'caption', 'article', 'script', 'email', 'post'];
      if (!validFormats.includes(format as OutputFormat)) {
        return createErrorResponse(
          'INVALID_FORMAT',
          `Invalid output format. Must be one of: ${validFormats.join(', ')}`,
          400
        );
      }

      outputFormat = format as OutputFormat;

      if (voiceProfileStr) {
        try {
          voiceProfile = JSON.parse(voiceProfileStr);
        } catch (error) {
          return createErrorResponse('INVALID_VOICE_PROFILE', 'Invalid voice profile JSON', 400);
        }
      }

      // Transcribe audio
      isAudio = true;
      const audioBuffer = Buffer.from(await audioFile.arrayBuffer());
      const audioFormat = audioFile.name.split('.').pop() as any;

      try {
        const transcription = await transcribeAudio(audioBuffer, audioFormat);
        rawInput = transcription.transcript;
      } catch (error: any) {
        return createErrorResponse(
          'TRANSCRIPTION_FAILED',
          `Failed to transcribe audio: ${error.message}`,
          500
        );
      }
    } else {
      // Text input
      const body = await request.json();
      rawInput = body.rawInput;
      outputFormat = body.outputFormat || 'post';
      voiceProfile = body.voiceProfile;

      if (!rawInput) {
        return createErrorResponse('MISSING_INPUT', 'Raw input is required', 400);
      }

      // Validate output format
      const validFormats: OutputFormat[] = ['thread', 'caption', 'article', 'script', 'email', 'post'];
      if (!validFormats.includes(outputFormat)) {
        return createErrorResponse(
          'INVALID_FORMAT',
          `Invalid output format. Must be one of: ${validFormats.join(', ')}`,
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
        workflowType: 'half-thought',
        input: { rawInput, outputFormat, voiceProfile, isAudio },
      });
      executionId = execution.id;
      // Update status to running
      await workflowExecutionModel.updateStatus(executionId, 'running');
    }

    // Prepare workflow request
    const workflowRequest: WorkflowRequest = {
      userId: user.userId,
      workflowType: 'half-thought',
      input: { rawInput, outputFormat, voiceProfile },
      parameters: { outputFormat, voiceProfile },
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
          polishedContent: result.output,
          metadata: {
            ...result.metadata,
            isAudio,
            originalInput: rawInput.substring(0, 200), // First 200 chars for reference
          },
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
        'Failed to execute half-thought workflow',
        500
      );
    }
  } catch (error: any) {
    console.error('Half-thought workflow error:', error);
    return createErrorResponse(
      'INTERNAL_ERROR',
      error.message || 'Internal server error',
      500
    );
  }
}

export const POST = requireAuth(handler);
