import { drizzle } from 'drizzle-orm/bun-sqlite';
import { Database } from 'bun:sqlite';
import { users, refreshTokens } from './schema';
import { migrate } from 'drizzle-orm/bun-sqlite/migrator';

const sqlite = new Database('auth.db');
export const db = drizzle(sqlite);

// Executar migrações automaticamente (comentado para desenvolvimento)
// migrate(db, { migrationsFolder: './drizzle' });

export { users, refreshTokens };
