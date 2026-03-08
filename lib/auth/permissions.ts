/**
 * Role-Based Access Control (RBAC)
 * Defines permissions and role checking
 */

import { projectModel } from '@/lib/db/models';
import { AppError } from '@/lib/utils/errors';

export type Role = 'owner' | 'editor' | 'viewer';

export type Permission =
  | 'project:read'
  | 'project:write'
  | 'project:delete'
  | 'project:share'
  | 'collaborator:add'
  | 'collaborator:remove'
  | 'version:create'
  | 'version:rollback'
  | 'asset:upload'
  | 'asset:delete';

/**
 * Role permissions mapping
 */
const rolePermissions: Record<Role, Permission[]> = {
  owner: [
    'project:read',
    'project:write',
    'project:delete',
    'project:share',
    'collaborator:add',
    'collaborator:remove',
    'version:create',
    'version:rollback',
    'asset:upload',
    'asset:delete',
  ],
  editor: [
    'project:read',
    'project:write',
    'version:create',
    'asset:upload',
    'asset:delete',
  ],
  viewer: ['project:read'],
};

/**
 * Check if role has permission
 */
export function hasPermission(role: Role, permission: Permission): boolean {
  return rolePermissions[role].includes(permission);
}

/**
 * Check if user has permission for a project
 */
export async function checkProjectPermission(
  projectId: string,
  userId: string,
  permission: Permission
): Promise<boolean> {
  const role = await projectModel.getUserRole(projectId, userId);
  if (!role) {
    return false;
  }

  return hasPermission(role, permission);
}

/**
 * Require permission for a project (throws error if not authorized)
 */
export async function requireProjectPermission(
  projectId: string,
  userId: string,
  permission: Permission
): Promise<void> {
  const hasAccess = await checkProjectPermission(projectId, userId, permission);

  if (!hasAccess) {
    throw new AppError(
      'FORBIDDEN',
      `You don't have permission to perform this action`,
      403,
      { permission, projectId }
    );
  }
}

/**
 * Check if user is project owner
 */
export async function isProjectOwner(projectId: string, userId: string): Promise<boolean> {
  const role = await projectModel.getUserRole(projectId, userId);
  return role === 'owner';
}

/**
 * Require user to be project owner
 */
export async function requireProjectOwner(projectId: string, userId: string): Promise<void> {
  const isOwner = await isProjectOwner(projectId, userId);

  if (!isOwner) {
    throw new AppError(
      'FORBIDDEN',
      'Only the project owner can perform this action',
      403,
      { projectId }
    );
  }
}

/**
 * Get all permissions for a role
 */
export function getRolePermissions(role: Role): Permission[] {
  return rolePermissions[role];
}

/**
 * Check if user has access to project (any role)
 */
export async function hasProjectAccess(projectId: string, userId: string): Promise<boolean> {
  return projectModel.hasAccess(projectId, userId);
}

/**
 * Require user to have access to project
 */
export async function requireProjectAccess(projectId: string, userId: string): Promise<void> {
  const hasAccess = await hasProjectAccess(projectId, userId);

  if (!hasAccess) {
    throw new AppError(
      'FORBIDDEN',
      'You don\'t have access to this project',
      403,
      { projectId }
    );
  }
}
