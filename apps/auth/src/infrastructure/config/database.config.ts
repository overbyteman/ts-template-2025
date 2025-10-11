import { databaseConfig as envDatabaseConfig } from './env.config';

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
  url: envDatabaseConfig.url,
  type: 'sqlite',
  ssl: process.env.DATABASE_SSL === 'true',
  pool: {
    min: parseInt(process.env.DATABASE_POOL_MIN || '2'),
    max: parseInt(process.env.DATABASE_POOL_MAX || '10')
  }
};
