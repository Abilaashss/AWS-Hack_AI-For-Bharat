/**
 * Perspective-Shift Workflow Utilities
 * Helper functions for perspective transformation workflows
 */

import { BiasAnalysis, TransformedContent, EmotionalTrigger } from '@/lib/types';

export interface ComparisonView {
  original: {
    text: string;
    biasAnalysis: BiasAnalysis;
    emotionalTriggers: EmotionalTrigger[];
  };
  transformed: {
    text: string;
    changes: TransformedContent['changes'];
    perspectiveShift: number;
  };
  annotations: Annotation[];
  highlights: Highlight[];
}

export interface Annotation {
  id: string;
  type: 'bias' | 'trigger' | 'change' | 'fact';
  position: { start: number; end: number };
  content: string;
  description: string;
  severity?: 'low' | 'medium' | 'high';
}

export interface Highlight {
  id: string;
  originalPosition: { start: number; end: number };
  transformedPosition: { start: number; end: number };
  type: 'tone' | 'framing' | 'word-choice' | 'emphasis';
  reason: string;
}

/**
 * Create side-by-side comparison view
 */
export function createComparisonView(
  originalContent: string,
  biasAnalysis: BiasAnalysis,
  emotionalTriggers: EmotionalTrigger[],
  transformedContent: TransformedContent
): ComparisonView {
  const annotations = createAnnotations(
    originalContent,
    biasAnalysis,
    emotionalTriggers
  );

  const highlights = createHighlights(transformedContent.changes);

  return {
    original: {
      text: originalContent,
      biasAnalysis,
      emotionalTriggers,
    },
    transformed: {
      text: transformedContent.text,
      changes: transformedContent.changes,
      perspectiveShift: transformedContent.perspectiveShift,
    },
    annotations,
    highlights,
  };
}

/**
 * Create annotations for original content
 */
function createAnnotations(
  content: string,
  biasAnalysis: BiasAnalysis,
  emotionalTriggers: EmotionalTrigger[]
): Annotation[] {
  const annotations: Annotation[] = [];

  // Add bias annotations
  biasAnalysis.biasVectors.forEach((vector, index) => {
    vector.evidence.forEach((evidence) => {
      const position = findTextPosition(content, evidence);
      if (position) {
        annotations.push({
          id: `bias-${index}-${annotations.length}`,
          type: 'bias',
          position,
          content: evidence,
          description: `${vector.dimension} bias (${vector.direction > 0 ? 'right' : 'left'}-leaning, strength: ${vector.strength.toFixed(2)})`,
          severity: vector.strength > 0.7 ? 'high' : vector.strength > 0.4 ? 'medium' : 'low',
        });
      }
    });
  });

  // Add emotional trigger annotations
  emotionalTriggers.forEach((trigger, index) => {
    const position = findTextPosition(content, trigger.text);
    if (position) {
      annotations.push({
        id: `trigger-${index}`,
        type: 'trigger',
        position,
        content: trigger.text,
        description: `${trigger.emotion} trigger (intensity: ${trigger.intensity.toFixed(2)}) - ${trigger.context}`,
        severity: trigger.intensity > 0.7 ? 'high' : trigger.intensity > 0.4 ? 'medium' : 'low',
      });
    }
  });

  return annotations;
}

/**
 * Create highlights for changes
 */
function createHighlights(changes: TransformedContent['changes']): Highlight[] {
  return changes.map((change, index) => ({
    id: `highlight-${index}`,
    originalPosition: { start: 0, end: 0 }, // Would need actual positions
    transformedPosition: { start: 0, end: 0 }, // Would need actual positions
    type: change.changeType,
    reason: change.reason,
  }));
}

/**
 * Find text position in content
 */
function findTextPosition(
  content: string,
  text: string
): { start: number; end: number } | null {
  const index = content.indexOf(text);
  if (index === -1) return null;

  return {
    start: index,
    end: index + text.length,
  };
}

/**
 * Format comparison for display
 */
export function formatComparisonForDisplay(comparison: ComparisonView): {
  original: string;
  transformed: string;
  summary: string;
} {
  const summary = `
Perspective Shift: ${(comparison.transformed.perspectiveShift * 100).toFixed(0)}%
Bias Detected: ${comparison.original.biasAnalysis.overallBias}
Emotional Triggers: ${comparison.original.emotionalTriggers.length}
Changes Made: ${comparison.transformed.changes.length}
  `.trim();

  return {
    original: comparison.original.text,
    transformed: comparison.transformed.text,
    summary,
  };
}
