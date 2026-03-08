/**
 * Validation Utilities
 */

import { z } from 'zod';

// Email validation
export const emailSchema = z.string().email('Invalid email address');

// Password validation (min 8 chars, at least one letter and one number)
export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[a-zA-Z]/, 'Password must contain at least one letter')
  .regex(/[0-9]/, 'Password must contain at least one number');

// Username validation (alphanumeric, 3-20 chars)
export const usernameSchema = z
  .string()
  .min(3, 'Username must be at least 3 characters')
  .max(20, 'Username must be at most 20 characters')
  .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores');

// Content validation
export const contentSchema = z.object({
  type: z.enum(['text', 'image', 'video', 'audio', 'multi-modal']),
  data: z.string(),
  metadata: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    tags: z.array(z.string()),
    platform: z.enum(['twitter', 'linkedin', 'instagram', 'tiktok', 'blog', 'email']).optional(),
  }),
});

// Workflow request validation
export const workflowRequestSchema = z.object({
  workflowType: z.enum(['perspective-shift', 'personalize', 'half-thought', 'design-copilot']),
  input: z.any(),
  parameters: z.any(),
});

export function validateEmail(email: string): boolean {
  return emailSchema.safeParse(email).success;
}

export function validatePassword(password: string): boolean {
  return passwordSchema.safeParse(password).success;
}

export function validateUsername(username: string): boolean {
  return usernameSchema.safeParse(username).success;
}
