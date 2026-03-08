/**
 * Agent Initialization
 * Ensures all agents are registered on application startup
 */

import { registerAllAgents } from './specialized';

let initialized = false;

/**
 * Initialize all agents
 * This should be called once when the application starts
 */
export function initializeAgents(): void {
  if (initialized) {
    return;
  }

  registerAllAgents();
  initialized = true;
}

// Auto-initialize on module load
initializeAgents();
