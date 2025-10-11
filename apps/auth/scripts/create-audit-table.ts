#!/usr/bin/env bun

import { Database } from 'bun:sqlite';

async function createAuditTable() {
  console.log('🔧 Creating audit_logs table...\n');

  try {
    // Create SQLite database connection
    const sqlite = new Database('auth.db');

    // Create the audit_logs table
    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS audit_logs (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        action TEXT NOT NULL,
        resource TEXT NOT NULL,
        resource_id TEXT NOT NULL,
        details TEXT,
        ip_address TEXT,
        user_agent TEXT,
        timestamp INTEGER NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      )
    `);

    // Create indexes
    sqlite.exec(`
      CREATE INDEX IF NOT EXISTS audit_logs_user_id_idx ON audit_logs(user_id)
    `);

    sqlite.exec(`
      CREATE INDEX IF NOT EXISTS audit_logs_action_idx ON audit_logs(action)
    `);

    sqlite.exec(`
      CREATE INDEX IF NOT EXISTS audit_logs_resource_idx ON audit_logs(resource)
    `);

    sqlite.exec(`
      CREATE INDEX IF NOT EXISTS audit_logs_timestamp_idx ON audit_logs(timestamp)
    `);

    sqlite.exec(`
      CREATE INDEX IF NOT EXISTS audit_logs_user_action_idx ON audit_logs(user_id, action)
    `);

    console.log('✅ Audit logs table created successfully!');
    console.log('✅ Indexes created successfully!');
    console.log('');

    // Test the table
    console.log('🧪 Testing table creation...');
    const result = sqlite.prepare('SELECT name FROM sqlite_master WHERE type="table" AND name="audit_logs"').get();
    
    if (result) {
      console.log('✅ Table audit_logs exists in database');
    } else {
      console.log('❌ Table audit_logs not found');
    }

    // Show table structure
    console.log('\n📋 Table structure:');
    const tableInfo = sqlite.prepare('PRAGMA table_info(audit_logs)').all();
    console.table(tableInfo);

    // Close the database connection
    sqlite.close();

    console.log('\n🎉 Audit logs table setup completed successfully!');

  } catch (error) {
    console.error('❌ Failed to create audit logs table:', error);
    process.exit(1);
  }
}

// Run the migration
createAuditTable();
