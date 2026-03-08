/**
 * User Model
 * Handles user data operations in DynamoDB
 */

import { v4 as uuidv4 } from 'uuid';
import { dynamoDBService } from '@/lib/aws/dynamodb';
import { dynamoDBConfig } from '@/lib/config/aws';
import { User, VoiceProfile } from '@/lib/types';
import bcrypt from 'bcryptjs';

export class UserModel {
  private tableName = dynamoDBConfig.tables.users;

  /**
   * Create a new user
   */
  async create(data: {
    email: string;
    password: string;
    username: string;
    firstName?: string;
    lastName?: string;
  }): Promise<User> {
    const passwordHash = await bcrypt.hash(data.password, 10);
    const now = new Date();

    const user: User = {
      id: uuidv4(),
      email: data.email.toLowerCase(),
      passwordHash,
      username: data.username,
      profile: {
        firstName: data.firstName,
        lastName: data.lastName,
      },
      preferences: {
        theme: 'light',
        notifications: true,
        analytics: true,
      },
      subscription: {
        tier: 'free',
        status: 'active',
      },
      createdAt: now,
      updatedAt: now,
    };

    await dynamoDBService.put(this.tableName, user);
    return user;
  }

  /**
   * Find user by ID
   */
  async findById(id: string): Promise<User | null> {
    const result = await dynamoDBService.get(this.tableName, { id });
    return result as User | null;
  }

  /**
   * Find user by email
   */
  async findByEmail(email: string): Promise<User | null> {
    const results = await dynamoDBService.query(
      this.tableName,
      'email = :email',
      { ':email': email.toLowerCase() },
      { indexName: 'email-index', limit: 1 }
    );

    return results.length > 0 ? (results[0] as User) : null;
  }

  /**
   * Find user by username
   */
  async findByUsername(username: string): Promise<User | null> {
    const results = await dynamoDBService.query(
      this.tableName,
      'username = :username',
      { ':username': username },
      { indexName: 'username-index', limit: 1 }
    );

    return results.length > 0 ? (results[0] as User) : null;
  }

  /**
   * Update user
   */
  async update(id: string, updates: Partial<User>): Promise<User> {
    const updatedUser = await dynamoDBService.update(this.tableName, { id }, {
      ...updates,
      updatedAt: new Date(),
    });

    return updatedUser as User;
  }

  /**
   * Update user profile
   */
  async updateProfile(
    id: string,
    profile: Partial<User['profile']>
  ): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    return this.update(id, {
      profile: { ...user.profile, ...profile },
    });
  }

  /**
   * Update user preferences
   */
  async updatePreferences(
    id: string,
    preferences: Partial<User['preferences']>
  ): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    return this.update(id, {
      preferences: { ...user.preferences, ...preferences },
    });
  }

  /**
   * Update voice profile
   */
  async updateVoiceProfile(id: string, voiceProfile: VoiceProfile): Promise<User> {
    return this.update(id, { voiceProfile });
  }

  /**
   * Verify password
   */
  async verifyPassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.passwordHash);
  }

  /**
   * Update password
   */
  async updatePassword(id: string, newPassword: string): Promise<User> {
    const passwordHash = await bcrypt.hash(newPassword, 10);
    return this.update(id, { passwordHash });
  }

  /**
   * Delete user (soft delete by updating status)
   */
  async delete(id: string): Promise<void> {
    await dynamoDBService.delete(this.tableName, { id });
  }

  /**
   * Check if email exists
   */
  async emailExists(email: string): Promise<boolean> {
    const user = await this.findByEmail(email);
    return user !== null;
  }

  /**
   * Check if username exists
   */
  async usernameExists(username: string): Promise<boolean> {
    const user = await this.findByUsername(username);
    return user !== null;
  }
}

// Singleton instance
export const userModel = new UserModel();
