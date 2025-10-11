import { drizzle } from 'drizzle-orm/bun-sqlite';
import { Database } from 'bun:sqlite';
import * as schema from './schema';

// Create SQLite database connection
const sqlite = new Database('auth.db');

// Create Drizzle instance
export const db = drizzle(sqlite, { schema });

// Export schema for migrations
export { schema };
