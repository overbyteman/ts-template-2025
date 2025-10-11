import { Database } from 'bun:sqlite';
import { drizzle } from 'drizzle-orm/bun-sqlite';
import { users, accounts, sessions, verifications } from '../src/infrastructure/database/schemas/auth.schema';

async function createAuthTables() {
  console.log('🔧 Creating Auth tables...');
  
  // Create database connection
  const sqlite = new Database('auth.db');
  const db = drizzle(sqlite);
  
  try {
    // Create users table
    console.log('📋 Creating users table...');
    await sqlite.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        emailVerified INTEGER DEFAULT 0,
        image TEXT,
        createdAt INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
        updatedAt INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
      )
    `);
    
    // Create accounts table
    console.log('📋 Creating accounts table...');
    await sqlite.exec(`
      CREATE TABLE IF NOT EXISTS accounts (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        type TEXT NOT NULL,
        provider TEXT NOT NULL,
        providerAccountId TEXT NOT NULL,
        refreshToken TEXT,
        accessToken TEXT,
        expiresAt INTEGER,
        tokenType TEXT,
        scope TEXT,
        idToken TEXT,
        sessionState TEXT,
        createdAt INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
        updatedAt INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
        FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
      )
    `);
    
    // Create sessions table
    console.log('📋 Creating sessions table...');
    await sqlite.exec(`
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        expiresAt INTEGER NOT NULL,
        token TEXT NOT NULL UNIQUE,
        createdAt INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
        updatedAt INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
        ipAddress TEXT,
        userAgent TEXT,
        FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
      )
    `);
    
    // Create verifications table
    console.log('📋 Creating verifications table...');
    await sqlite.exec(`
      CREATE TABLE IF NOT EXISTS verifications (
        id TEXT PRIMARY KEY,
        identifier TEXT NOT NULL,
        value TEXT NOT NULL,
        expiresAt INTEGER NOT NULL,
        createdAt INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
        updatedAt INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
      )
    `);
    
    // Create indexes
    console.log('📊 Creating indexes...');
    await sqlite.exec(`
      CREATE INDEX IF NOT EXISTS users_email_idx ON users (email);
      CREATE INDEX IF NOT EXISTS users_created_at_idx ON users (createdAt);
      CREATE INDEX IF NOT EXISTS accounts_user_id_idx ON accounts (userId);
      CREATE INDEX IF NOT EXISTS accounts_provider_idx ON accounts (provider);
      CREATE INDEX IF NOT EXISTS accounts_provider_account_id_idx ON accounts (providerAccountId);
      CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions (userId);
      CREATE INDEX IF NOT EXISTS sessions_token_idx ON sessions (token);
      CREATE INDEX IF NOT EXISTS sessions_expires_at_idx ON sessions (expiresAt);
      CREATE INDEX IF NOT EXISTS verifications_identifier_idx ON verifications (identifier);
      CREATE INDEX IF NOT EXISTS verifications_value_idx ON verifications (value);
      CREATE INDEX IF NOT EXISTS verifications_expires_at_idx ON verifications (expiresAt);
    `);
    
    console.log('✅ Better Auth tables created successfully!');
    
    // Test the tables
    console.log('🧪 Testing table creation...');
    const userCount = await sqlite.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
    const accountCount = await sqlite.prepare('SELECT COUNT(*) as count FROM accounts').get() as { count: number };
    const sessionCount = await sqlite.prepare('SELECT COUNT(*) as count FROM sessions').get() as { count: number };
    const verificationCount = await sqlite.prepare('SELECT COUNT(*) as count FROM verifications').get() as { count: number };
    
    console.log('📊 Table counts:');
    console.log(`  - Users: ${userCount.count}`);
    console.log(`  - Accounts: ${accountCount.count}`);
    console.log(`  - Sessions: ${sessionCount.count}`);
    console.log(`  - Verifications: ${verificationCount.count}`);
    
  } catch (error) {
    console.error('❌ Error creating Better Auth tables:', error);
    throw error;
  } finally {
    sqlite.close();
  }
}

// Run the script
createAuthTables().catch(error => {
  console.error('❌ Script failed:', error);
  process.exit(1);
});
