import postgres from 'postgres';
import { logger } from './logging/enhanced-logger';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class AuthRepository {
  private db: postgres.Sql;

  constructor() {
    const connectionString = process.env.DATABASE_URL || 'postgresql://auth_user:auth_password@postgres:5432/auth_dev';
    this.db = postgres(connectionString, { max: 1 });
  }

  async findById(id: string): Promise<AuthUser | null> {
    try {
      const [user] = await this.db`SELECT * FROM users WHERE id = ${id}`;
      if (!user) return null;
      
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        emailVerified: Boolean(user.is_email_verified),
        image: user.image || undefined,
        createdAt: new Date(user.created_at),
        updatedAt: new Date(user.updated_at),
      };
    } catch (error) {
      logger.error('Error finding user by ID:', error);
      return null;
    }
  }

  async findByEmail(email: string): Promise<AuthUser | null> {
    try {
      const [user] = await this.db`SELECT * FROM users WHERE email = ${email}`;
      if (!user) return null;
      
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        emailVerified: Boolean(user.is_email_verified),
        image: user.image || undefined,
        createdAt: new Date(user.created_at),
        updatedAt: new Date(user.updated_at),
      };
    } catch (error) {
      logger.error('Error finding user by email:', error);
      return null;
    }
  }

  async create(user: Omit<AuthUser, 'createdAt' | 'updatedAt'>): Promise<AuthUser> {
    try {
      const now = new Date();
      
      const [newUser] = await this.db`
        INSERT INTO users (id, name, email, is_email_verified, image, created_at, updated_at)
        VALUES (${user.id}, ${user.name}, ${user.email}, ${user.emailVerified}, ${user.image || null}, ${now}, ${now})
        RETURNING *
      `;
      
      return {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        emailVerified: Boolean(newUser.is_email_verified),
        image: newUser.image || undefined,
        createdAt: new Date(newUser.created_at),
        updatedAt: new Date(newUser.updated_at),
      };
    } catch (error) {
      logger.error('Error creating user:', error);
      throw error;
    }
  }

  async update(id: string, updates: Partial<AuthUser>): Promise<AuthUser | null> {
    try {
      const now = new Date();
      const updateFields: string[] = [];
      const updateValues: any[] = [];

      if (updates.name) {
        updateFields.push('name = ${updates.name}');
      }
      if (updates.email) {
        updateFields.push('email = ${updates.email}');
      }
      if (updates.emailVerified !== undefined) {
        updateFields.push('is_email_verified = ${updates.emailVerified}');
      }
      if (updates.image !== undefined) {
        updateFields.push('image = ${updates.image}');
      }

      updateFields.push('updated_at = ${now}');

      const [updatedUser] = await this.db`
        UPDATE users 
        SET ${this.db.unsafe(updateFields.join(', '))} 
        WHERE id = ${id}
        RETURNING *
      `;

      if (!updatedUser) return null;

      return {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        emailVerified: Boolean(updatedUser.is_email_verified),
        image: updatedUser.image || undefined,
        createdAt: new Date(updatedUser.created_at),
        updatedAt: new Date(updatedUser.updated_at),
      };
    } catch (error) {
      logger.error('Error updating user:', error);
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.db`DELETE FROM users WHERE id = ${id}`;
    } catch (error) {
      logger.error('Error deleting user:', error);
      throw error;
    }
  }

  async exists(id: string): Promise<boolean> {
    try {
      const user = await this.findById(id);
      return user !== null;
    } catch (error) {
      logger.error('Error checking user existence:', error);
      return false;
    }
  }

  async existsByEmail(email: string): Promise<boolean> {
    try {
      const user = await this.findByEmail(email);
      return user !== null;
    } catch (error) {
      logger.error('Error checking email existence:', error);
      return false;
    }
  }
}
