import { webhookModel } from '@/lib/db/models';
import crypto from 'crypto';

export class WebhookService {

    /**
     * Dispatch an event to all registered webhooks for a user that match the given event type.
     */
    async dispatchEvent(userId: string, event: string, payload: any): Promise<void> {
        try {
            const userWebhooks = await webhookModel.findByUserId(userId);
            const activeWebhooks = userWebhooks.filter(w => w.isActive && w.events.includes(event));

            // Run requests in parallel without awaiting their individual results 
            // so we don't block the main flow of the app.
            activeWebhooks.forEach(webhook => {
                this.sendWebhook(webhook.url, webhook.secret, event, payload).catch(err => {
                    console.error(`Failed to send webhook to ${webhook.url}:`, err);
                });
            });
        } catch (error) {
            console.error('Error dispatching webhooks:', error);
        }
    }

    private async sendWebhook(url: string, secret: string, event: string, payload: any): Promise<void> {
        const body = JSON.stringify({
            event,
            timestamp: new Date().toISOString(),
            data: payload
        });

        const signature = crypto.createHmac('sha256', secret).update(body).digest('hex');

        let attempts = 0;
        const maxRetries = 3;

        while (attempts < maxRetries) {
            try {
                const response = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-kiro-signature': signature,
                        'x-kiro-event': event,
                    },
                    body: body,
                    // Short timeout to not hang too long on dead endpoints
                    signal: AbortSignal.timeout(5000)
                });

                if (response.ok) {
                    return; // Success, break out.
                } else {
                    console.warn(`Webhook received HTTP ${response.status} from ${url}`);
                }
            } catch (error) {
                console.warn(`Webhook delivery error on ${url}:`, error);
            }

            attempts++;
            if (attempts < maxRetries) {
                // Exponential backoff
                await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempts) * 1000));
            }
        }

        throw new Error(`Failed to deliver webhook to ${url} after ${maxRetries} attempts.`);
    }
}

export const webhookService = new WebhookService();
