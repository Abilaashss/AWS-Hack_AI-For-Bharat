import { AppError } from '@/lib/utils/errors';
import { Content } from '@/lib/types';
import { s3Client } from '@/lib/aws/s3';
import { PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { env } from '@/lib/config/env';

export class PublishingService {

    /**
     * Generates a signed URL to download content as a formatted document.
     * In a complete app, this would use a library like PDFKit to generate binary data on the fly.
     */
    async generateExportUrl(content: Content, format: 'md' | 'json' | 'txt'): Promise<string> {
        const key = `exports/${content.userId}/${content.id}-${Date.now()}.${format}`;
        let body = '';
        let contentType = 'text/plain';

        switch (format) {
            case 'md':
                body = `# ${content.title}\n\n${content.body}`;
                contentType = 'text/markdown';
                break;
            case 'json':
                body = JSON.stringify(content, null, 2);
                contentType = 'application/json';
                break;
            case 'txt':
                body = `${content.title}\n\n${content.body}`;
                break;
            default:
                throw new AppError('Unsupported export format', 400);
        }

        try {
            const command = new PutObjectCommand({
                Bucket: env.awsS3Bucket,
                Key: key,
                Body: body,
                ContentType: contentType,
            });

            await s3Client.send(command);

            // Generate pre-signed URL valid for 1 hour
            const getCommand = new GetObjectCommand({
                Bucket: env.awsS3UploadBucket,
                Key: key,
                ResponseContentDisposition: `attachment; filename="${content.title.replace(/[^a-z0-9]/gi, '_')}.${format}"`
            });

            return await getSignedUrl(s3Client, getCommand, { expiresIn: 3600 });

        } catch (error) {
            console.error('Export failed:', error);
            throw new AppError('Failed to generate export file', 500);
        }
    }

    /**
     * Minimal mock implementation for publishing to social platforms
     */
    async publishToSocial(content: Content, platform: string, accessToken: string): Promise<{ success: boolean; url?: string; error?: string }> {
        console.log(`Publishing content ${content.id} to ${platform}...`);

        // Simulate API latency
        await new Promise(resolve => setTimeout(resolve, 800));

        // Mock success for now based on platform length just for variability
        if (platform.length > 2) {
            return {
                success: true,
                url: `https://${platform}.com/post/${Date.now()}`
            };
        }

        return {
            success: false,
            error: `API Rate limit exceeded for ${platform}`
        };
    }
}

export const publishingService = new PublishingService();
