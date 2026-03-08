/**
 * Environment Configuration
 * Type-safe environment variables
 */

export const env = {
  // Node environment
  nodeEnv: process.env.NODE_ENV || 'development',
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',

  // Application
  appUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',

  // Authentication
  jwtSecret: process.env.JWT_SECRET || 'change-this-in-production',
  jwtExpiresIn: (process.env.JWT_EXPIRES_IN || '7d') as string,
  nextAuthSecret: process.env.NEXTAUTH_SECRET || 'change-this-in-production',
  nextAuthUrl: process.env.NEXTAUTH_URL || 'http://localhost:3000',

  // OAuth
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
  githubClientId: process.env.GITHUB_CLIENT_ID || '',
  githubClientSecret: process.env.GITHUB_CLIENT_SECRET || '',

  // Redis
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  redisPassword: process.env.REDIS_PASSWORD || '',

  // Rate Limiting
  rateLimitRequests: parseInt(process.env.RATE_LIMIT_REQUESTS || '1000', 10),
  rateLimitWindow: parseInt(process.env.RATE_LIMIT_WINDOW || '3600', 10),

  // Features
  enableContentModeration: process.env.ENABLE_CONTENT_MODERATION === 'true',
  enableAnalytics: process.env.ENABLE_ANALYTICS === 'true',

  // AWS Configurations
  awsDynamoDbTablePrefix: process.env.DYNAMODB_TABLE_PREFIX || 'kiro',
  awsS3Bucket: process.env.AWS_S3_BUCKET || 'kiro-uploads-dev',
} as const;

// Validate required environment variables
export function validateEnv() {
  const required = [
    'AWS_ACCESS_KEY_ID',
    'AWS_SECRET_ACCESS_KEY',
    'JWT_SECRET',
    'NEXTAUTH_SECRET',
  ];

  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0 && env.isProduction) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  return true;
}
