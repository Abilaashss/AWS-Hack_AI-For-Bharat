import { websocketService } from './websocket-service';
import { webhookService } from './webhook-service';
import { workflowExecutionModel } from '@/lib/db/models';

export interface ProgressUpdate {
    executionId: string;
    stage: string;
    progressPercentage: number;
    message?: string;
    estimatedCompletionTime?: string;
}

export class ProgressService {

    /**
     * Emit a progress update for a long-running workflow.
     * This pushes to both Socket.IO (for active UI sessions) and Webhooks (for integrations)
     */
    async emitProgress(userId: string, update: ProgressUpdate): Promise<void> {
        try {
            // 1. Update DB model
            const execution = await workflowExecutionModel.findById(update.executionId);
            if (execution) {
                // Not full status update, but we can track progress in trace if needed
                // In production, we'd add it to execution model state or a sub-status
            }

            // 2. Push to WebSocket (UI)
            // Send to a private user room
            websocketService.getIO().to(`user_${userId}`).emit('workflow_progress', update);

            // 3. Push to Webhooks
            await webhookService.dispatchEvent(userId, 'workflow.progress', update);

        } catch (error) {
            console.error('Failed to emit progress:', error);
        }
    }

    /**
     * Mark a workflow as complete and notify
     */
    async emitComplete(userId: string, executionId: string, result: any): Promise<void> {
        try {
            // Push to WebSocket
            websocketService.getIO().to(`user_${userId}`).emit('workflow_complete', {
                executionId,
                result
            });

            // Push to Webhooks
            await webhookService.dispatchEvent(userId, 'workflow.complete', {
                executionId,
                result
            });
        } catch (error) {
            console.error('Failed to emit complete:', error);
        }
    }

    /**
     * Mark a workflow as failed and notify
     */
    async emitFailed(userId: string, executionId: string, errorMsg: string): Promise<void> {
        try {
            // Push to WebSocket
            websocketService.getIO().to(`user_${userId}`).emit('workflow_failed', {
                executionId,
                error: errorMsg
            });

            // Push to Webhooks
            await webhookService.dispatchEvent(userId, 'workflow.failed', {
                executionId,
                error: errorMsg
            });
        } catch (error) {
            console.error('Failed to emit failed:', error);
        }
    }
}

export const progressService = new ProgressService();
