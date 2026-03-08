/**
 * AWS Transcribe Service
 * Handles audio transcription using AWS Transcribe
 */

import {
  TranscribeClient,
  StartTranscriptionJobCommand,
  GetTranscriptionJobCommand,
  TranscriptionJob,
} from '@aws-sdk/client-transcribe';
import { awsConfig } from '@/lib/config/aws';
import { s3Client } from './s3';
import { PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { v4 as uuidv4 } from 'uuid';

const transcribeClient = new TranscribeClient(awsConfig);

export interface TranscriptionResult {
  transcript: string;
  confidence: number;
  duration: number;
  jobId: string;
}

/**
 * Transcribe audio file to text
 */
export async function transcribeAudio(
  audioBuffer: Buffer,
  audioFormat: 'mp3' | 'mp4' | 'wav' | 'flac' | 'ogg' | 'webm' = 'mp3'
): Promise<TranscriptionResult> {
  const jobId = `transcription-${uuidv4()}`;
  const s3Key = `audio-uploads/${jobId}.${audioFormat}`;
  const bucketName = process.env.AWS_S3_BUCKET || 'ai-content-platform';

  try {
    // Upload audio to S3
    await s3Client.send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: s3Key,
        Body: audioBuffer,
        ContentType: `audio/${audioFormat}`,
      })
    );

    // Start transcription job
    const transcriptionCommand = new StartTranscriptionJobCommand({
      TranscriptionJobName: jobId,
      LanguageCode: 'en-US',
      MediaFormat: audioFormat,
      Media: {
        MediaFileUri: `s3://${bucketName}/${s3Key}`,
      },
      OutputBucketName: bucketName,
      OutputKey: `transcriptions/${jobId}.json`,
    });

    await transcribeClient.send(transcriptionCommand);

    // Poll for completion
    const result = await pollTranscriptionJob(jobId);

    return result;
  } catch (error: any) {
    console.error('Transcription error:', error);
    throw new Error(`Failed to transcribe audio: ${error.message}`);
  }
}

/**
 * Poll transcription job until complete
 */
async function pollTranscriptionJob(
  jobId: string,
  maxAttempts: number = 60,
  intervalMs: number = 2000
): Promise<TranscriptionResult> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const command = new GetTranscriptionJobCommand({
      TranscriptionJobName: jobId,
    });

    const response = await transcribeClient.send(command);
    const job = response.TranscriptionJob;

    if (!job) {
      throw new Error('Transcription job not found');
    }

    if (job.TranscriptionJobStatus === 'COMPLETED') {
      return await extractTranscriptionResult(job);
    }

    if (job.TranscriptionJobStatus === 'FAILED') {
      throw new Error(`Transcription failed: ${job.FailureReason}`);
    }

    // Wait before next poll
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }

  throw new Error('Transcription timeout: job did not complete in time');
}

/**
 * Extract transcript from completed job
 */
async function extractTranscriptionResult(
  job: TranscriptionJob
): Promise<TranscriptionResult> {
  if (!job.Transcript?.TranscriptFileUri) {
    throw new Error('Transcript file URI not found');
  }

  // Parse S3 URI
  const uri = job.Transcript.TranscriptFileUri;
  const match = uri.match(/s3:\/\/([^\/]+)\/(.+)/);

  if (!match) {
    throw new Error('Invalid transcript file URI');
  }

  const [, bucket, key] = match;

  // Download transcript from S3
  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key,
  });

  const response = await s3Client.send(command);
  const transcriptData = await response.Body?.transformToString();

  if (!transcriptData) {
    throw new Error('Failed to read transcript data');
  }

  const transcriptJson = JSON.parse(transcriptData);
  const transcript = transcriptJson.results?.transcripts?.[0]?.transcript || '';
  
  // Calculate average confidence
  const items = transcriptJson.results?.items || [];
  const confidenceScores = items
    .filter((item: any) => item.confidence)
    .map((item: any) => parseFloat(item.confidence));
  
  const avgConfidence =
    confidenceScores.length > 0
      ? confidenceScores.reduce((a: number, b: number) => a + b, 0) / confidenceScores.length
      : 0;

  return {
    transcript,
    confidence: avgConfidence,
    duration: parseFloat(job.MediaSampleRateHertz?.toString() || '0'),
    jobId: job.TranscriptionJobName || '',
  };
}

/**
 * Transcribe audio from URL
 */
export async function transcribeAudioFromUrl(
  audioUrl: string,
  audioFormat: 'mp3' | 'mp4' | 'wav' | 'flac' | 'ogg' | 'webm' = 'mp3'
): Promise<TranscriptionResult> {
  const jobId = `transcription-${uuidv4()}`;

  try {
    // Start transcription job directly from URL
    const transcriptionCommand = new StartTranscriptionJobCommand({
      TranscriptionJobName: jobId,
      LanguageCode: 'en-US',
      MediaFormat: audioFormat,
      Media: {
        MediaFileUri: audioUrl,
      },
    });

    await transcribeClient.send(transcriptionCommand);

    // Poll for completion
    const result = await pollTranscriptionJob(jobId);

    return result;
  } catch (error: any) {
    console.error('Transcription error:', error);
    throw new Error(`Failed to transcribe audio from URL: ${error.message}`);
  }
}

export { transcribeClient };
