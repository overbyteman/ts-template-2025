import { Pool, PoolClient } from 'pg';
import { loggerFactory } from '../../../../../libs/observability/src/logging/logger-factory';

const logger = loggerFactory.createLogger();

// Database interface for type safety
export interface Database {
  users: {
    id: string;
    email: string;
    name: string;
    role: 'admin' | 'user';
    password_hash: string;
    password_salt: string;
    password_algorithm: string;
    password_parameters: string; // JSON string
    is_email_verified: boolean;
    last_login_at: Date | null;
    created_at: Date;
    updated_at: Date;
  };
  
  refresh_tokens: {
    id: string;
    user_id: string;
    token: string;
    algorithm: string;
    security_level: string;
    hybrid_mode: boolean;
    expires_at: Date;
    is_revoked: boolean;
    created_at: Date;
  };
  
  audit_logs: {
    id: string;
    user_id: string | null;
    action: string;
    resource: string;
    resource_id: string;
    details: string | null; // JSON string
    ip_address: string | null;
    user_agent: string | null;
    timestamp: Date;
    created_at: Date;
    updated_at: Date;
  };
}

// Type helpers
export type User = Database['users'];
export type NewUser = Omit<User, 'created_at' | 'updated_at'> & {
  created_at?: Date;
  updated_at?: Date;
};

export type RefreshToken = Database['refresh_tokens'];
export type NewRefreshToken = Omit<RefreshToken, 'created_at'> & {
  created_at?: Date;
};

export type AuditLog = Database['audit_logs'];
export type NewAuditLog = Omit<AuditLog, 'created_at' | 'updated_at'> & {
  created_at?: Date;
  updated_at?: Date;
};

// Database class for type-safe operations
export class DatabaseClient {
  private pool: Pool;

  constructor() {
    // Parse DATABASE_URL or use individual components
    const dbUrl = process.env.DATABASE_URL || 'postgresql://localhost:5432/auth_db';
    let config;
    
    if (dbUrl.includes('postgresql://')) {
      config = {
        connectionString: dbUrl,
        ssl: false,
        max: 20,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
      };
    } else {
      config = {
        host: 'localhost',
        port: 5432,
        user: 'auth_user',
        password: 'auth_password',
        database: 'auth_dev',
        ssl: false,
        max: 20,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
      };
    }
    
    this.pool = new Pool(config);
  }

  async connect(): Promise<void> {
    try {
      const client = await this.pool.connect();
      await client.query('SELECT 1');
      client.release();
      logger.info('✅ Database connected successfully');
    } catch (error) {
      logger.error('❌ Database connection failed:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    try {
      await this.pool.end();
      logger.info('✅ Database disconnected successfully');
    } catch (error) {
      logger.error('❌ Database disconnection failed:', error);
      throw error;
    }
  }

  // Users operations
  async findUserByEmail(email: string): Promise<User | null> {
    const client = await this.pool.connect();
    try {
      logger.info('🔍 Finding user by email:', { email });
      const result = await client.query(
        'SELECT * FROM users WHERE email = $1 LIMIT 1',
        [email]
      );
      logger.info('🔍 Found user by email:', { found: !!result.rows[0], id: result.rows[0]?.id, email: result.rows[0]?.email });
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async findUserById(id: string): Promise<User | null> {
    const client = await this.pool.connect();
    try {
      logger.info('🔍 Finding user by ID:', { id });
      const result = await client.query(
        'SELECT * FROM users WHERE id = $1 LIMIT 1',
        [id]
      );
      logger.info('🔍 Found user:', { found: !!result.rows[0], id: result.rows[0]?.id });
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async createUser(user: NewUser): Promise<User> {
    const client = await this.pool.connect();
    try {
      logger.info('🔍 Creating user:', { id: user.id, email: user.email });
      logger.info('🔍 Create SQL:', `INSERT INTO users (id, email, name, role, password_hash, password_salt, password_algorithm, password_parameters, is_email_verified, last_login_at, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`);
      logger.info('🔍 Create params:', [user.id, user.email, user.name, user.role, user.password_hash, user.password_salt, user.password_algorithm, user.password_parameters, user.is_email_verified, user.last_login_at, user.created_at, user.updated_at]);
      logger.info('🔍 About to execute INSERT query');
      try {
        const result = await client.query(
          `INSERT INTO users (id, email, name, role, password_hash, password_salt, password_algorithm, password_parameters, is_email_verified, last_login_at, created_at, updated_at) 
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) 
           RETURNING *`,
        [
          user.id,
          user.email,
          user.name,
          user.role,
          user.password_hash,
          user.password_salt,
          user.password_algorithm,
          user.password_parameters,
          user.is_email_verified,
          user.last_login_at,
          user.created_at || new Date(),
          user.updated_at || new Date()
        ]
      );
      logger.info('✅ User created successfully:', { id: result.rows[0].id, email: result.rows[0].email });
      return result.rows[0];
      } catch (error) {
        logger.error('❌ Error creating user:', error);
        throw error;
      }
    } finally {
      client.release();
    }
  }

  async updateUser(user: User): Promise<User> {
    const client = await this.pool.connect();
    try {
      logger.info('🔍 Updating user:', { id: user.id, email: user.email });
      logger.info('🔍 Update SQL:', `UPDATE users SET email = $2, name = $3, role = $4, password_hash = $5, password_salt = $6, password_algorithm = $7, password_parameters = $8, is_email_verified = $9, last_login_at = $10, updated_at = $11 WHERE id = $1`);
      logger.info('🔍 Update params:', [user.id, user.email, user.name, user.role, user.password_hash, user.password_salt, user.password_algorithm, user.password_parameters, user.is_email_verified, user.last_login_at, new Date()]);
      const result = await client.query(
        `UPDATE users SET 
         email = $2, name = $3, role = $4, password_hash = $5, password_salt = $6, 
         password_algorithm = $7, password_parameters = $8, is_email_verified = $9, 
         last_login_at = $10, updated_at = $11 
         WHERE id = $1 
         RETURNING *`,
        [
          user.id,
          user.email,
          user.name,
          user.role,
          user.password_hash,
          user.password_salt,
          user.password_algorithm,
          user.password_parameters,
          user.is_email_verified,
          user.last_login_at,
          new Date()
        ]
      );
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async deleteUser(id: string): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query('DELETE FROM users WHERE id = $1', [id]);
    } finally {
      client.release();
    }
  }

  async findAllUsers(): Promise<User[]> {
    const client = await this.pool.connect();
    try {
      const result = await client.query('SELECT * FROM users ORDER BY created_at DESC');
      return result.rows;
    } finally {
      client.release();
    }
  }

  async findUserByRefreshToken(token: string): Promise<User | null> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(
        `SELECT u.* FROM users u 
         INNER JOIN refresh_tokens rt ON u.id = rt.user_id 
         WHERE rt.token_hash = $1 AND rt.expires_at > NOW()`,
        [token]
      );
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async saveRefreshToken(userId: string, token: string, expiresAt: Date): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query(
        `INSERT INTO refresh_tokens (user_id, token_hash, expires_at) 
         VALUES ($1, $2, $3)`,
        [userId, token, expiresAt]
      );
    } finally {
      client.release();
    }
  }

  // Health check
  async healthCheck(): Promise<boolean> {
    try {
      const client = await this.pool.connect();
      await client.query('SELECT 1');
      client.release();
      return true;
    } catch (error) {
      logger.error('❌ Database health check failed:', error);
      return false;
    }
  }

  async query(sql: string, params?: any[]): Promise<any> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(sql, params);
      return result;
    } finally {
      client.release();
    }
  }

  async updateLastLogin(userId: string, loginAt: Date): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query(
        'UPDATE users SET "last_login_at" = $1, "updated_at" = $2 WHERE id = $3',
        [loginAt, new Date(), userId]
      );
    } finally {
      client.release();
    }
  }

  async revokeRefreshToken(tokenId: string): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query(
        'DELETE FROM refresh_tokens WHERE id = $1',
        [tokenId]
      );
    } finally {
      client.release();
    }
  }

  async revokeAllRefreshTokens(userId: string): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query(
        'DELETE FROM refresh_tokens WHERE "userId" = $1',
        [userId]
      );
    } finally {
      client.release();
    }
  }
}

export const db = new DatabaseClient();

// Connection management functions
export async function connectDatabase(): Promise<void> {
  return db.connect();
}

export async function disconnectDatabase(): Promise<void> {
  return db.disconnect();
}

export async function checkDatabaseHealth(): Promise<boolean> {
  return db.healthCheck();
}