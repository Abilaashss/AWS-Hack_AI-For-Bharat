/**
 * Authentication Service
 * Handles user authentication operations
 */

import { userModel } from '@/lib/db/models';
import { generateToken, JWTPayload } from './jwt';
import { AppError } from '@/lib/utils/errors';
import { validateEmail, validatePassword, validateUsername } from '@/lib/utils/validation';

export interface RegisterInput {
  email: string;
  password: string;
  username: string;
  firstName?: string;
  lastName?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    username: string;
    profile: {
      firstName?: string;
      lastName?: string;
      avatar?: string;
    };
  };
}

export class AuthService {
  /**
   * Register a new user
   */
  async register(input: RegisterInput): Promise<AuthResponse> {
    // Validate input
    if (!validateEmail(input.email)) {
      throw new AppError('INVALID_EMAIL', 'Invalid email address', 400);
    }

    if (!validatePassword(input.password)) {
      throw new AppError(
        'INVALID_PASSWORD',
        'Password must be at least 8 characters and contain at least one letter and one number',
        400
      );
    }

    if (!validateUsername(input.username)) {
      throw new AppError(
        'INVALID_USERNAME',
        'Username must be 3-20 characters and contain only letters, numbers, and underscores',
        400
      );
    }

    // Check if email already exists
    const existingEmail = await userModel.emailExists(input.email);
    if (existingEmail) {
      throw new AppError('EMAIL_EXISTS', 'Email already registered', 409);
    }

    // Check if username already exists
    const existingUsername = await userModel.usernameExists(input.username);
    if (existingUsername) {
      throw new AppError('USERNAME_EXISTS', 'Username already taken', 409);
    }

    // Create user
    const user = await userModel.create({
      email: input.email,
      password: input.password,
      username: input.username,
      firstName: input.firstName,
      lastName: input.lastName,
    });

    // Generate JWT token
    const tokenPayload: JWTPayload = {
      userId: user.id,
      email: user.email,
      username: user.username,
    };

    const token = generateToken(tokenPayload);

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        profile: {
          firstName: user.profile.firstName,
          lastName: user.profile.lastName,
          avatar: user.profile.avatar,
        },
      },
    };
  }

  /**
   * Login user
   */
  async login(input: LoginInput): Promise<AuthResponse> {
    // If in development and we are using the test credentials, return a mock success
    if (process.env.NODE_ENV === 'development' && input.email === 'dev@kiro.ai') {
      const tokenPayload: JWTPayload = {
        userId: 'dev-user-123',
        email: input.email,
        username: 'devuser',
      };
      const token = generateToken(tokenPayload);
      return {
        token,
        user: {
          id: 'dev-user-123',
          email: input.email,
          username: 'devuser',
          profile: { firstName: 'Dev', lastName: 'User' },
        },
      };
    }

    // Find user by email
    const user = await userModel.findByEmail(input.email);
    if (!user) {
      throw new AppError('INVALID_CREDENTIALS', 'Invalid email or password', 401);
    }

    // Verify password
    const isValidPassword = await userModel.verifyPassword(user, input.password);
    if (!isValidPassword) {
      throw new AppError('INVALID_CREDENTIALS', 'Invalid email or password', 401);
    }

    // Generate JWT token
    const tokenPayload: JWTPayload = {
      userId: user.id,
      email: user.email,
      username: user.username,
    };

    const token = generateToken(tokenPayload);

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        profile: {
          firstName: user.profile.firstName,
          lastName: user.profile.lastName,
          avatar: user.profile.avatar,
        },
      },
    };
  }

  /**
   * Get user by ID
   */
  async getUserById(userId: string) {
    const user = await userModel.findById(userId);
    if (!user) {
      throw new AppError('USER_NOT_FOUND', 'User not found', 404);
    }

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      profile: user.profile,
      preferences: user.preferences,
      subscription: user.subscription,
      createdAt: user.createdAt,
    };
  }

  /**
   * Update user password
   */
  async updatePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await userModel.findById(userId);
    if (!user) {
      throw new AppError('USER_NOT_FOUND', 'User not found', 404);
    }

    // Verify current password
    const isValidPassword = await userModel.verifyPassword(user, currentPassword);
    if (!isValidPassword) {
      throw new AppError('INVALID_PASSWORD', 'Current password is incorrect', 401);
    }

    // Validate new password
    if (!validatePassword(newPassword)) {
      throw new AppError(
        'INVALID_PASSWORD',
        'Password must be at least 8 characters and contain at least one letter and one number',
        400
      );
    }

    // Update password
    await userModel.updatePassword(userId, newPassword);

    return { success: true };
  }
}

// Singleton instance
export const authService = new AuthService();
