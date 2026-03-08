/**
 * Authentication Module Index
 * Exports all authentication-related functionality
 */

export { authService, AuthService } from './service';
export type { RegisterInput, LoginInput, AuthResponse } from './service';

export { generateToken, verifyToken, decodeToken, extractTokenFromHeader } from './jwt';
export type { JWTPayload } from './jwt';

export { requireAuth, optionalAuth, getUserFromRequest } from './middleware';
export type { AuthenticatedRequest } from './middleware';

export {
  hasPermission,
  checkProjectPermission,
  requireProjectPermission,
  isProjectOwner,
  requireProjectOwner,
  getRolePermissions,
  hasProjectAccess,
  requireProjectAccess,
} from './permissions';
export type { Role, Permission } from './permissions';
