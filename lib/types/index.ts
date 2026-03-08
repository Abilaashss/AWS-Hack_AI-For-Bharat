/**
 * Core Type Definitions
 * Based on design.md specifications
 */

// User Types
export interface User {
  id: string;
  email: string;
  passwordHash: string;
  username: string;
  profile: {
    firstName?: string;
    lastName?: string;
    avatar?: string;
    bio?: string;
  };
  voiceProfile?: VoiceProfile;
  preferences: {
    theme: 'light' | 'dark';
    notifications: boolean;
    analytics: boolean;
  };
  subscription: {
    tier: 'free' | 'pro' | 'enterprise';
    status: 'active' | 'cancelled' | 'expired';
    expiresAt?: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface VoiceProfile {
  vocabulary: string[];
  sentenceStructure: 'simple' | 'complex' | 'varied';
  humor: boolean;
  formality: number;
  catchphrases: string[];
}

// Content Types
export type Platform = 'twitter' | 'linkedin' | 'instagram' | 'tiktok' | 'blog' | 'email';
export type OutputFormat = 'thread' | 'caption' | 'article' | 'script' | 'email' | 'post';

export interface Content {
  id: string;
  userId: string;
  type: 'text' | 'image' | 'video' | 'audio' | 'multi-modal';
  data: string;
  metadata: ContentMetadata;
  workflow?: {
    type: string;
    input: any;
    parameters: any;
    agentTrace: AgentExecution[];
  };
  analytics: {
    views: number;
    shares: number;
    clicks: number;
    engagement: number;
  };
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  type: 'video' | 'audio' | 'design' | 'document';
  ownerId: string;
  collaborators: Collaborator[];
  content: MultiModalContent;
  brandGuidelinesId?: string;
  assets: Asset[];
  versions: Version[];
  currentVersion: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Collaborator {
  userId: string;
  role: 'owner' | 'editor' | 'viewer';
  addedAt: Date;
}

export interface Version {
  id: string;
  projectId: string;
  content: MultiModalContent;
  createdBy: string;
  createdAt: Date;
  message?: string;
}

export interface Asset {
  id: string;
  type: string;
  url: string;
  name: string;
  createdAt: Date;
}

export interface MultiModalContent {
  text?: string;
  images?: string[];
  audio?: string[];
  video?: string[];
}

export interface BrandGuidelines {
  id: string;
  userId: string;
  name: string;
  colors: {
    primary: string[];
    secondary: string[];
    accent: string[];
  };
  fonts: {
    heading: string;
    body: string;
    sizes: Record<string, string>;
  };
  tone: string[];
  voice: string;
  logos?: string[];
  imagery?: {
    style: string;
    restrictions: string[];
  };
  messaging?: {
    taglines: string[];
    keyMessages: string[];
    avoidWords: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface Logo {
  id: string;
  url: string;
  type: string;
}

export interface ContentMetadata {
  title?: string;
  description?: string;
  tags: string[];
  platform?: Platform;
  audience?: AudienceProfile;
  brandId?: string;
}

export interface AudienceProfile {
  demographics: {
    ageRange?: string;
    location?: string;
    education?: string;
  };
  interests: string[];
  knowledgeLevel: 'beginner' | 'intermediate' | 'expert';
  tone: 'formal' | 'casual' | 'professional' | 'friendly';
}

// Agent Types
export interface BiasAnalysis {
  biasVectors: BiasVector[];
  overallBias: 'left' | 'right' | 'neutral' | 'mixed';
  confidence: number;
  explanation: string;
}

export interface BiasVector {
  dimension: string;
  direction: number;
  strength: number;
  evidence: string[];
}

export interface EmotionalTrigger {
  text: string;
  emotion: 'fear' | 'anger' | 'joy' | 'sadness' | 'disgust' | 'surprise';
  intensity: number;
  context: string;
}

export interface TransformedContent {
  text: string;
  changes: ContentChange[];
  factualAccuracy: number;
  perspectiveShift: number;
  explanation: string;
}

export interface ContentChange {
  original: string;
  transformed: string;
  changeType: 'tone' | 'framing' | 'word-choice' | 'emphasis';
  reason: string;
}

// Workflow Types
export interface WorkflowRequest {
  userId: string;
  workflowType: 'perspective-shift' | 'personalize' | 'half-thought' | 'design-copilot';
  input: any;
  parameters: any;
}

export interface WorkflowResult {
  success: boolean;
  output: any;
  metadata: WorkflowMetadata;
  agentTrace: AgentExecution[];
}

export interface WorkflowMetadata {
  executionTime: number;
  tokensUsed: number;
  confidence: number;
}

export interface AgentExecution {
  agentType: string;
  subtaskId: string;
  input: any;
  output: any;
  confidence: number;
  executionTime: number;
  llmCalls: LLMCall[];
}

export interface LLMCall {
  provider: 'bedrock-claude' | 'bedrock-titan';
  model: string;
  prompt: string;
  response: string;
  tokens: {
    input: number;
    output: number;
  };
  latency: number;
  timestamp: Date;
}

// API Types
export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: APIError;
}

export interface APIError {
  code: string;
  message: string;
  details?: any;
  suggestion?: string;
  timestamp: string;
  requestId: string;
}
