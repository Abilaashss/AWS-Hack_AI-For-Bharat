import { v4 as uuidv4 } from 'uuid';
import { dynamoDBService as dynamoDb } from '@/lib/aws/dynamodb';
import { Project, Collaborator, Version } from '@/lib/types';
import { env } from '@/lib/config/env';
import { AppError } from '@/lib/utils/errors';

export class ProjectService {
    private readonly tableName = env.awsDynamoDbTablePrefix + '-projects';

    /**
     * Create new project
     */
    async createProject(userId: string, name: string, description?: string): Promise<Project> {
        const now = new Date().toISOString();

        if (!name) throw new AppError('Project name is required', 400);

        const project: Omit<Project, 'status'> & { status: string } = {
            id: uuidv4(),
            name,
            description,
            ownerId: userId,
            status: 'active',
            settings: {},
            createdAt: now as unknown as Date,
            updatedAt: now as unknown as Date,
        };

        try {
            await dynamoDb.put(this.tableName, {
                ...project,
                PK: `PROJECT#${project.id}`,
                SK: `METADATA`,
                GSI1PK: `USER#${userId}`,
                GSI1SK: `PROJECT#${now}`,
                Type: 'Project',
            });
            // Automatically add owner as collaborator
            await this.addCollaborator(project.id, userId, 'owner');

            return project;
        } catch (error) {
            console.error('Error creating project:', error);
            throw new AppError('Failed to create project', 500);
        }
    }

    /**
     * Get project metadata
     */
    async getProject(projectId: string): Promise<Project | null> {
        try {
            const Item = await dynamoDb.get(this.tableName, {
                PK: `PROJECT#${projectId}`,
                SK: `METADATA`,
            });
            if (!Item) return null;

            const { PK, SK, GSI1PK, GSI1SK, Type, ...project } = Item;
            return project as unknown as Project;
        } catch (error) {
            console.error('Error getting project:', error);
            throw new AppError('Failed to get project', 500);
        }
    }

    /**
     * List projects for user
     */
    async listProjects(userId: string): Promise<Project[]> {
        try {
            const Items = await dynamoDb.query(
                this.tableName,
                'GSI1PK = :pk AND begins_with(GSI1SK, :skPrefix)',
                {
                    ':pk': `USER#${userId}`,
                    ':skPrefix': 'PROJECT#',
                },
                { indexName: 'GSI1' }
            );
            if (!Items) return [];

            return Items.map(item => {
                const { PK, SK, GSI1PK, GSI1SK, Type, ...project } = item;
                return project as Project;
            });
        } catch (error) {
            console.error('Error listing projects:', error);
            throw new AppError('Failed to list projects', 500);
        }
    }

    /**
     * Add a collaborator to the project
     */
    async addCollaborator(projectId: string, userId: string, role: 'owner' | 'editor' | 'viewer'): Promise<Collaborator> {
        const now = new Date().toISOString();

        const collaborator: Omit<Collaborator, 'joinedAt'> & { joinedAt: string } = {
            id: uuidv4(),
            userId,
            role,
            joinedAt: now,
        };

        try {
            await dynamoDb.put(this.tableName, {
                ...collaborator,
                PK: `PROJECT#${projectId}`,
                SK: `COLLAB#${userId}`,
                GSI1PK: `USER#${userId}`,
                GSI1SK: `COLLAB#${projectId}`,
                Type: 'Collaborator',
            });
            return collaborator;
        } catch (error: any) {
            console.error('Error adding collaborator:', error);
            if (error.name === 'ConditionalCheckFailedException') {
                // Fallback to update if they already exist
                return this.updateCollaboratorRole(projectId, userId, role);
            }
            throw new AppError('Failed to add collaborator', 500);
        }
    }

    /**
     * Update collaborator role
     */
    async updateCollaboratorRole(projectId: string, userId: string, role: string): Promise<Collaborator> {
        try {
            const Attributes = await dynamoDb.update(
                this.tableName,
                {
                    PK: `PROJECT#${projectId}`,
                    SK: `COLLAB#${userId}`
                },
                { role }
            );
            if (!Object.keys(Attributes).length) throw new AppError('Collaborator not found', 404);
            const { PK, SK, GSI1PK, GSI1SK, Type, ...collab } = Attributes;
            return collab as Collaborator;
        } catch (error) {
            console.error('Error updating collaborator:', error);
            throw new AppError('Failed to update collaborator', 500);
        }
    }

    /**
     * Get all collaborators for a project
     */
    async getCollaborators(projectId: string): Promise<Collaborator[]> {
        try {
            const Items = await dynamoDb.query(
                this.tableName,
                'PK = :pk AND begins_with(SK, :skPrefix)',
                {
                    ':pk': `PROJECT#${projectId}`,
                    ':skPrefix': 'COLLAB#',
                }
            );
            if (!Items) return [];

            return Items.map(item => {
                const { PK, SK, GSI1PK, GSI1SK, Type, ...collaborator } = item;
                return collaborator as Collaborator;
            });
        } catch (error) {
            console.error('Error getting collaborators:', error);
            throw new AppError('Failed to list collaborators', 500);
        }
    }
}

export const projectService = new ProjectService();
