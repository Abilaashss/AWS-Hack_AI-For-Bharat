/**
 * Project Model
 * Handles project data operations in DynamoDB
 */

import { v4 as uuidv4 } from 'uuid';
import { dynamoDBService } from '@/lib/aws/dynamodb';
import { dynamoDBConfig } from '@/lib/config/aws';
import { Project, Collaborator, Version, Asset, MultiModalContent } from '@/lib/types';

export class ProjectModel {
  private tableName = dynamoDBConfig.tables.projects;

  /**
   * Create new project
   */
  async create(data: {
    name: string;
    description?: string;
    type: Project['type'];
    ownerId: string;
    brandGuidelinesId?: string;
  }): Promise<Project> {
    const now = new Date();
    const versionId = uuidv4();

    const project: Project = {
      id: uuidv4(),
      name: data.name,
      description: data.description,
      type: data.type,
      ownerId: data.ownerId,
      collaborators: [
        {
          userId: data.ownerId,
          role: 'owner',
          addedAt: now,
        },
      ],
      content: {},
      brandGuidelinesId: data.brandGuidelinesId,
      assets: [],
      versions: [
        {
          id: versionId,
          projectId: '',
          content: {},
          createdBy: data.ownerId,
          createdAt: now,
          message: 'Initial version',
        },
      ],
      currentVersion: versionId,
      createdAt: now,
      updatedAt: now,
    };

    project.versions[0].projectId = project.id;

    await dynamoDBService.put(this.tableName, project);
    return project;
  }

  /**
   * Find project by ID
   */
  async findById(id: string): Promise<Project | null> {
    const result = await dynamoDBService.get(this.tableName, { id });
    return result as Project | null;
  }

  /**
   * Find all projects by owner ID
   */
  async findByOwnerId(ownerId: string): Promise<Project[]> {
    const results = await dynamoDBService.query(
      this.tableName,
      'ownerId = :ownerId',
      { ':ownerId': ownerId },
      {
        indexName: 'ownerId-createdAt-index',
        scanIndexForward: false,
      }
    );

    return results as Project[];
  }

  /**
   * Update project
   */
  async update(id: string, updates: Partial<Project>): Promise<Project> {
    const updatedProject = await dynamoDBService.update(this.tableName, { id }, {
      ...updates,
      updatedAt: new Date(),
    });

    return updatedProject as Project;
  }

  /**
   * Update project content and create new version
   */
  async updateContent(
    id: string,
    content: MultiModalContent,
    userId: string,
    message?: string
  ): Promise<Project> {
    const project = await this.findById(id);
    if (!project) {
      throw new Error('Project not found');
    }

    const newVersion: Version = {
      id: uuidv4(),
      projectId: id,
      content,
      createdBy: userId,
      createdAt: new Date(),
      message,
    };

    return this.update(id, {
      content,
      versions: [...project.versions, newVersion],
      currentVersion: newVersion.id,
    });
  }

  /**
   * Add collaborator
   */
  async addCollaborator(
    projectId: string,
    userId: string,
    role: Collaborator['role']
  ): Promise<Project> {
    const project = await this.findById(projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    // Check if collaborator already exists
    const exists = project.collaborators.some((c) => c.userId === userId);
    if (exists) {
      throw new Error('Collaborator already exists');
    }

    const newCollaborator: Collaborator = {
      userId,
      role,
      addedAt: new Date(),
    };

    return this.update(projectId, {
      collaborators: [...project.collaborators, newCollaborator],
    });
  }

  /**
   * Remove collaborator
   */
  async removeCollaborator(projectId: string, userId: string): Promise<Project> {
    const project = await this.findById(projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    // Cannot remove owner
    if (project.ownerId === userId) {
      throw new Error('Cannot remove project owner');
    }

    return this.update(projectId, {
      collaborators: project.collaborators.filter((c) => c.userId !== userId),
    });
  }

  /**
   * Get version history
   */
  async getVersionHistory(projectId: string): Promise<Version[]> {
    const project = await this.findById(projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    return project.versions.sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  /**
   * Rollback to version
   */
  async rollbackToVersion(projectId: string, versionId: string): Promise<Project> {
    const project = await this.findById(projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    const version = project.versions.find((v) => v.id === versionId);
    if (!version) {
      throw new Error('Version not found');
    }

    return this.update(projectId, {
      content: version.content,
      currentVersion: versionId,
    });
  }

  /**
   * Add asset
   */
  async addAsset(projectId: string, asset: Asset): Promise<Project> {
    const project = await this.findById(projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    return this.update(projectId, {
      assets: [...project.assets, asset],
    });
  }

  /**
   * Remove asset
   */
  async removeAsset(projectId: string, assetId: string): Promise<Project> {
    const project = await this.findById(projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    return this.update(projectId, {
      assets: project.assets.filter((a) => a.id !== assetId),
    });
  }

  /**
   * Delete project
   */
  async delete(id: string): Promise<void> {
    await dynamoDBService.delete(this.tableName, { id });
  }

  /**
   * Check if user has access to project
   */
  async hasAccess(projectId: string, userId: string): Promise<boolean> {
    const project = await this.findById(projectId);
    if (!project) {
      return false;
    }

    return project.collaborators.some((c) => c.userId === userId);
  }

  /**
   * Get user role in project
   */
  async getUserRole(
    projectId: string,
    userId: string
  ): Promise<Collaborator['role'] | null> {
    const project = await this.findById(projectId);
    if (!project) {
      return null;
    }

    const collaborator = project.collaborators.find((c) => c.userId === userId);
    return collaborator?.role || null;
  }
}

// Singleton instance
export const projectModel = new ProjectModel();
