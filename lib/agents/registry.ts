/**
 * Agent Registry
 * Manages registration and retrieval of specialized agents
 */

import { BaseAgent } from './base-agent';

export class AgentRegistry {
  private agents: Map<string, BaseAgent> = new Map();

  /**
   * Register an agent
   */
  register(name: string, agent: BaseAgent): void {
    this.agents.set(name, agent);
  }

  /**
   * Get an agent by name
   */
  get(name: string): BaseAgent | undefined {
    return this.agents.get(name);
  }

  /**
   * Check if agent exists
   */
  has(name: string): boolean {
    return this.agents.has(name);
  }

  /**
   * Get all registered agent names
   */
  getAgentNames(): string[] {
    return Array.from(this.agents.keys());
  }

  /**
   * Unregister an agent
   */
  unregister(name: string): boolean {
    return this.agents.delete(name);
  }

  /**
   * Clear all agents
   */
  clear(): void {
    this.agents.clear();
  }
}

// Singleton instance
export const agentRegistry = new AgentRegistry();
