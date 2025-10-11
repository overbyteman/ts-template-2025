import { Database } from 'bun:sqlite';
import { drizzle, BunSQLiteDatabase } from 'drizzle-orm/bun-sqlite';
import * as schema from './schema';

export class DatabaseConnectionPool {
  private static instance: DatabaseConnectionPool;
  private connections: Database[] = [];
  private maxConnections: number;
  private currentConnections: number = 0;
  private db: BunSQLiteDatabase<typeof schema> | null = null;

  private constructor(maxConnections: number = 10) {
    this.maxConnections = maxConnections;
    this.initializePool();
  }

  public static getInstance(maxConnections?: number): DatabaseConnectionPool {
    if (!DatabaseConnectionPool.instance) {
      DatabaseConnectionPool.instance = new DatabaseConnectionPool(maxConnections);
    }
    return DatabaseConnectionPool.instance;
  }

  private initializePool(): void {
    // Create initial connection
    const connection = new Database('auth.db');
    this.connections.push(connection);
    this.currentConnections = 1;
    
    // Create Drizzle instance with the first connection
    this.db = drizzle(connection, { schema });
    
    console.log(`✅ Database connection pool initialized with ${this.currentConnections} connections`);
  }

  public getConnection(): BunSQLiteDatabase<typeof schema> {
    if (!this.db) {
      throw new Error('Database connection pool not initialized');
    }
    return this.db;
  }

  public async getNewConnection(): Promise<Database> {
    if (this.currentConnections >= this.maxConnections) {
      throw new Error('Maximum number of database connections reached');
    }

    const connection = new Database('auth.db');
    this.connections.push(connection);
    this.currentConnections++;
    
    console.log(`📊 New database connection created. Total: ${this.currentConnections}/${this.maxConnections}`);
    return connection;
  }

  public releaseConnection(connection: Database): void {
    // In SQLite, we don't actually need to release connections
    // But we can track the usage for monitoring
    console.log(`📊 Database connection released. Active: ${this.currentConnections}`);
  }

  public getStats(): {
    currentConnections: number;
    maxConnections: number;
    availableConnections: number;
  } {
    return {
      currentConnections: this.currentConnections,
      maxConnections: this.maxConnections,
      availableConnections: this.maxConnections - this.currentConnections
    };
  }

  public async closeAll(): Promise<void> {
    for (const connection of this.connections) {
      connection.close();
    }
    this.connections = [];
    this.currentConnections = 0;
    this.db = null;
    console.log('✅ All database connections closed');
  }
}

// Export singleton instance
export const dbPool = DatabaseConnectionPool.getInstance();
export const db = dbPool.getConnection();
