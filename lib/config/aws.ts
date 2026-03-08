/**
 * AWS Configuration
 * Centralized configuration for all AWS services
 */

export const awsConfig = {
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  },
};

export const bedrockConfig = {
  region: awsConfig.region,
  credentials: awsConfig.credentials,
  models: {
    claude: process.env.BEDROCK_CLAUDE_MODEL_ID || 'anthropic.claude-3-5-sonnet-20241022-v2:0',
    gemini: process.env.BEDROCK_GEMINI_MODEL_ID || 'amazon.titan-text-premier-v1:0',
  },
};

export const dynamoDBConfig = {
  region: awsConfig.region,
  credentials: awsConfig.credentials,
  tablePrefix: process.env.DYNAMODB_TABLE_PREFIX || 'ai-content-platform',
  tables: {
    users: `${process.env.DYNAMODB_TABLE_PREFIX || 'ai-content-platform'}-users`,
    content: `${process.env.DYNAMODB_TABLE_PREFIX || 'ai-content-platform'}-content`,
    projects: `${process.env.DYNAMODB_TABLE_PREFIX || 'ai-content-platform'}-projects`,
    brandGuidelines: `${process.env.DYNAMODB_TABLE_PREFIX || 'ai-content-platform'}-brand-guidelines`,
    workflowExecutions: `${process.env.DYNAMODB_TABLE_PREFIX || 'ai-content-platform'}-workflow-executions`,
    webhooks: `${process.env.DYNAMODB_TABLE_PREFIX || 'ai-content-platform'}-webhooks`,
  },
};

export const s3Config = {
  region: process.env.S3_REGION || awsConfig.region,
  credentials: awsConfig.credentials,
  bucket: process.env.S3_BUCKET_NAME || 'ai-content-platform-assets',
};

export const transcribeConfig = {
  region: awsConfig.region,
  credentials: awsConfig.credentials,
  languageCode: process.env.TRANSCRIBE_LANGUAGE_CODE || 'en-US',
};
