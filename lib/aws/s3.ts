/**
 * AWS S3 Client
 * Handles file storage operations
 */

import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  ListObjectsV2Command,
  HeadObjectCommand,
  PutObjectCommandInput,
  GetObjectCommandInput,
  DeleteObjectCommandInput,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { s3Config } from '@/lib/config/aws';

export const s3Client = new S3Client({
  region: s3Config.region,
  credentials: s3Config.credentials,
});

export class S3Service {
  private client: S3Client;
  private bucket: string;

  constructor() {
    this.client = s3Client;
    this.bucket = s3Config.bucket;
  }

  /**
   * Upload file to S3
   */
  async upload(
    key: string,
    body: Buffer | Uint8Array | string,
    options?: {
      contentType?: string;
      metadata?: Record<string, string>;
    }
  ): Promise<string> {
    const params: PutObjectCommandInput = {
      Bucket: this.bucket,
      Key: key,
      Body: body,
      ContentType: options?.contentType,
      Metadata: options?.metadata,
    };

    try {
      await this.client.send(new PutObjectCommand(params));
      return `https://${this.bucket}.s3.${s3Config.region}.amazonaws.com/${key}`;
    } catch (error) {
      console.error('Error uploading to S3:', error);
      throw new Error('Failed to upload file to S3');
    }
  }

  /**
   * Download file from S3
   */
  async download(key: string): Promise<Buffer> {
    const params: GetObjectCommandInput = {
      Bucket: this.bucket,
      Key: key,
    };

    try {
      const response = await this.client.send(new GetObjectCommand(params));
      const stream = response.Body as any;
      const chunks: Uint8Array[] = [];

      for await (const chunk of stream) {
        chunks.push(chunk);
      }

      return Buffer.concat(chunks);
    } catch (error) {
      console.error('Error downloading from S3:', error);
      throw new Error('Failed to download file from S3');
    }
  }

  /**
   * Delete file from S3
   */
  async delete(key: string): Promise<void> {
    const params: DeleteObjectCommandInput = {
      Bucket: this.bucket,
      Key: key,
    };

    try {
      await this.client.send(new DeleteObjectCommand(params));
    } catch (error) {
      console.error('Error deleting from S3:', error);
      throw new Error('Failed to delete file from S3');
    }
  }

  /**
   * Get presigned URL for upload
   */
  async getPresignedUploadUrl(
    key: string,
    expiresIn: number = 3600,
    contentType?: string
  ): Promise<string> {
    const params: PutObjectCommandInput = {
      Bucket: this.bucket,
      Key: key,
      ContentType: contentType,
    };

    try {
      const command = new PutObjectCommand(params);
      return await getSignedUrl(this.client, command, { expiresIn });
    } catch (error) {
      console.error('Error generating presigned upload URL:', error);
      throw new Error('Failed to generate presigned upload URL');
    }
  }

  /**
   * Get presigned URL for download
   */
  async getPresignedDownloadUrl(key: string, expiresIn: number = 3600): Promise<string> {
    const params: GetObjectCommandInput = {
      Bucket: this.bucket,
      Key: key,
    };

    try {
      const command = new GetObjectCommand(params);
      return await getSignedUrl(this.client, command, { expiresIn });
    } catch (error) {
      console.error('Error generating presigned download URL:', error);
      throw new Error('Failed to generate presigned download URL');
    }
  }

  /**
   * List files in bucket
   */
  async list(prefix?: string, maxKeys: number = 1000): Promise<string[]> {
    try {
      const response = await this.client.send(
        new ListObjectsV2Command({
          Bucket: this.bucket,
          Prefix: prefix,
          MaxKeys: maxKeys,
        })
      );

      return response.Contents?.map((item) => item.Key || '') || [];
    } catch (error) {
      console.error('Error listing S3 objects:', error);
      throw new Error('Failed to list files from S3');
    }
  }

  /**
   * Check if file exists
   */
  async exists(key: string): Promise<boolean> {
    try {
      await this.client.send(
        new HeadObjectCommand({
          Bucket: this.bucket,
          Key: key,
        })
      );
      return true;
    } catch (error) {
      return false;
    }
  }
}

// Singleton instance
export const s3Service = new S3Service();
