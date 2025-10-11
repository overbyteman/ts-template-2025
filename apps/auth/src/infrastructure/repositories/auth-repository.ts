import { Database } from 'bun:sqlite';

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
  private db: Database;

  constructor() {
    this.db = new Database('auth.db');
  }

  async findById(id: string): Promise<AuthUser | null> {
    try {
        const stmt = this.db.prepare('SELECT * FROM auth_users WHERE id = ?');
      const user = stmt.get(id) as any;
      if (!user) return null;
      
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        emailVerified: Boolean(user.emailVerified),
        image: user.image || undefined,
        createdAt: new Date(user.createdAt * 1000),
        updatedAt: new Date(user.updatedAt * 1000),
      };
    } catch (error) {
      console.error('Error finding user by ID:', error);
      return null;
    }
  }

  async findByEmail(email: string): Promise<AuthUser | null> {
    try {
        const stmt = this.db.prepare('SELECT * FROM auth_users WHERE email = ?');
      const user = stmt.get(email) as any;
      if (!user) return null;
      
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        emailVerified: Boolean(user.emailVerified),
        image: user.image || undefined,
        createdAt: new Date(user.createdAt * 1000),
        updatedAt: new Date(user.updatedAt * 1000),
      };
    } catch (error) {
      console.error('Error finding user by email:', error);
      return null;
    }
  }

  async create(user: Omit<AuthUser, 'createdAt' | 'updatedAt'>): Promise<AuthUser> {
    try {
      const now = Math.floor(Date.now() / 1000);
      
          const stmt = this.db.prepare(`
            INSERT INTO auth_users (id, name, email, emailVerified, image, createdAt, updatedAt)
            VALUES (?, ?, ?, ?, ?, ?, ?)
          `);
      
      stmt.run(
        user.id,
        user.name,
        user.email,
        user.emailVerified ? 1 : 0,
        user.image || null,
        now,
        now
      );
      
      return {
        ...user,
        createdAt: new Date(now * 1000),
        updatedAt: new Date(now * 1000),
      };
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  async update(id: string, updates: Partial<AuthUser>): Promise<AuthUser | null> {
    try {
      const now = Math.floor(Date.now() / 1000);
      const updateFields: string[] = [];
      const updateValues: any[] = [];

      if (updates.name) {
        updateFields.push('name = ?');
        updateValues.push(updates.name);
      }
      if (updates.email) {
        updateFields.push('email = ?');
        updateValues.push(updates.email);
      }
      if (updates.emailVerified !== undefined) {
        updateFields.push('emailVerified = ?');
        updateValues.push(updates.emailVerified ? 1 : 0);
      }
      if (updates.image !== undefined) {
        updateFields.push('image = ?');
        updateValues.push(updates.image);
      }

      updateFields.push('updatedAt = ?');
      updateValues.push(now);
      updateValues.push(id);

          const stmt = this.db.prepare(`
            UPDATE auth_users 
            SET ${updateFields.join(', ')} 
            WHERE id = ?
          `);
      
      stmt.run(...updateValues);

      return await this.findById(id);
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    try {
          const stmt = this.db.prepare('DELETE FROM auth_users WHERE id = ?');
      stmt.run(id);
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  }

  async exists(id: string): Promise<boolean> {
    try {
      const user = await this.findById(id);
      return user !== null;
    } catch (error) {
      console.error('Error checking user existence:', error);
      return false;
    }
  }

  async existsByEmail(email: string): Promise<boolean> {
    try {
      const user = await this.findByEmail(email);
      return user !== null;
    } catch (error) {
      console.error('Error checking email existence:', error);
      return false;
    }
  }
}
