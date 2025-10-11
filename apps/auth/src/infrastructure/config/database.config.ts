export interface DatabaseConfig {
  url: string;
  type: 'sqlite' | 'postgresql' | 'mysql';
  ssl?: boolean;
  pool?: {
    min: number;
    max: number;
  };
}

export const databaseConfig: DatabaseConfig = {
  url: process.env.DATABASE_URL || 'auth.db',
  type: 'sqlite',
  ssl: process.env.DATABASE_SSL === 'true',
  pool: {
    min: parseInt(process.env.DATABASE_POOL_MIN || '2'),
    max: parseInt(process.env.DATABASE_POOL_MAX || '10')
  }
};
