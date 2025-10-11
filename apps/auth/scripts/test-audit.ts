#!/usr/bin/env bun

import { DatabaseAuditLogger, AuditLogHelper } from '../src/infrastructure/audit/audit-log';
import { AuditLogAction, AuditLogResource } from '../src/infrastructure/database/schemas/audit-log.schema';

async function testAuditLogger() {
  console.log('🧪 Testing Audit Logger...\n');

  const auditLogger = new DatabaseAuditLogger();

  try {
    // Test basic logging
    console.log('1. Testing basic audit logging...');
    await auditLogger.log({
      userId: 'test-user-123',
      action: AuditLogAction.USER_LOGIN,
      resource: AuditLogResource.USER,
      resourceId: 'test-user-123',
      details: { email: 'test@example.com' },
      ipAddress: '192.168.1.100',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    });
    console.log('✅ Basic audit log created successfully');
    console.log('');

    // Test helper functions
    console.log('2. Testing audit log helper functions...');
    
    await AuditLogHelper.logUserRegistration(
      auditLogger,
      'new-user-456',
      'newuser@example.com',
      '192.168.1.101',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
    );
    console.log('✅ User registration logged');

    await AuditLogHelper.logUserLogin(
      auditLogger,
      'existing-user-789',
      'existing@example.com',
      '192.168.1.102',
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36'
    );
    console.log('✅ User login logged');

    await AuditLogHelper.logPasswordChange(
      auditLogger,
      'user-password-change',
      '192.168.1.103',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    );
    console.log('✅ Password change logged');

    await AuditLogHelper.logLoginFailed(
      auditLogger,
      'failed@example.com',
      'Invalid password',
      '192.168.1.104',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    );
    console.log('✅ Failed login logged');

    await AuditLogHelper.logTokenRefresh(
      auditLogger,
      'token-user-123',
      '192.168.1.105',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
    );
    console.log('✅ Token refresh logged');
    console.log('');

    // Test querying
    console.log('3. Testing audit log queries...');
    
    const userLogs = await auditLogger.findByUserId('test-user-123', 10, 0);
    console.log(`✅ Found ${userLogs.length} logs for user test-user-123`);

    const loginLogs = await auditLogger.findByAction(AuditLogAction.USER_LOGIN, 10, 0);
    console.log(`✅ Found ${loginLogs.length} login logs`);

    const userResourceLogs = await auditLogger.findByResource(AuditLogResource.USER, 10, 0);
    console.log(`✅ Found ${userResourceLogs.length} user resource logs`);

    // Test date range query
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const today = new Date();
    
    const recentLogs = await auditLogger.findByDateRange(yesterday, today, 10, 0);
    console.log(`✅ Found ${recentLogs.length} logs from yesterday to today`);
    console.log('');

    // Test advanced query
    console.log('4. Testing advanced query...');
    const queryResult = await auditLogger.query({
      action: AuditLogAction.USER_LOGIN,
      limit: 5,
      offset: 0,
      sortBy: 'timestamp',
      sortOrder: 'desc'
    });
    console.log(`✅ Advanced query returned ${queryResult.logs.length} logs (total: ${queryResult.total})`);
    console.log('');

    // Test statistics
    console.log('5. Testing audit log statistics...');
    const stats = await auditLogger.getStats();
    console.log('✅ Audit log statistics:');
    console.log(`   Total logs: ${stats.totalLogs}`);
    console.log(`   Logs by action:`, stats.logsByAction);
    console.log(`   Logs by resource:`, stats.logsByResource);
    console.log(`   Daily logs (last 30 days): ${stats.logsByDay.length} days`);
    console.log('');

    console.log('🎉 All audit logger tests completed successfully!');

  } catch (error) {
    console.error('❌ Audit logger test failed:', error);
    process.exit(1);
  }
}

// Run the test
testAuditLogger();
