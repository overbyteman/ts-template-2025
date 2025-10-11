import { Database } from 'bun:sqlite';

async function createAuthUsersTable() {
  console.log('🔧 Creating Auth users table...');
  
  // Create database connection
  const sqlite = new Database('auth.db');
  
  try {
    // Create better-auth-users table (separate from existing users table)
        console.log('📋 Creating auth-users table...');
        await sqlite.exec(`
          CREATE TABLE IF NOT EXISTS auth_users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        emailVerified INTEGER DEFAULT 0,
        image TEXT,
        createdAt INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
        updatedAt INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
      )
    `);
    
    // Create indexes
    console.log('📊 Creating indexes...');
    await sqlite.exec(`
      CREATE INDEX IF NOT EXISTS auth_users_email_idx ON auth_users (email);
      CREATE INDEX IF NOT EXISTS auth_users_created_at_idx ON auth_users (createdAt);
    `);
    
    console.log('✅ Auth users table created successfully!');
    
    // Test the table
    console.log('🧪 Testing table creation...');
    const userCount = await sqlite.prepare('SELECT COUNT(*) as count FROM auth_users').get() as { count: number };
    console.log(`📊 Auth users count: ${userCount.count}`);
    
  } catch (error) {
    console.error('❌ Error creating Auth users table:', error);
    throw error;
  } finally {
    sqlite.close();
  }
}

// Run the script
createAuthUsersTable().catch(error => {
  console.error('❌ Script failed:', error);
  process.exit(1);
});
