#!/usr/bin/env bun

import { EmailNotificationService } from '../src/infrastructure/notifications/notification-service';

async function testEmailService() {
  console.log('🧪 Testing Email Notification Service...\n');

  const emailService = new EmailNotificationService();

  try {
    // Test health check
    console.log('1. Testing health check...');
    const health = await emailService.healthCheck();
    console.log('✅ Health check result:', health);
    console.log('');

    // Test basic email
    console.log('2. Testing basic email...');
    await emailService.sendEmail(
      'test@example.com',
      'Test Email',
      '<h1>Test Email</h1><p>This is a test email from the Auth Service.</p>'
    );
    console.log('✅ Basic email sent successfully');
    console.log('');

    // Test welcome email template
    console.log('3. Testing welcome email template...');
    await emailService.sendWelcomeEmail(
      'newuser@example.com',
      'John Doe',
      'https://example.com/verify?token=abc123'
    );
    console.log('✅ Welcome email sent successfully');
    console.log('');

    // Test password reset email template
    console.log('4. Testing password reset email template...');
    await emailService.sendPasswordResetEmail(
      'user@example.com',
      'Jane Smith',
      'https://example.com/reset?token=xyz789'
    );
    console.log('✅ Password reset email sent successfully');
    console.log('');

    // Test email verification template
    console.log('5. Testing email verification template...');
    await emailService.sendEmailVerificationEmail(
      'verify@example.com',
      'Bob Johnson',
      'https://example.com/verify?token=def456'
    );
    console.log('✅ Email verification sent successfully');
    console.log('');

    // Test login notification template
    console.log('6. Testing login notification template...');
    await emailService.sendLoginNotificationEmail(
      'security@example.com',
      'Alice Wilson',
      new Date().toISOString(),
      '192.168.1.100',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    );
    console.log('✅ Login notification sent successfully');
    console.log('');

    console.log('🎉 All email tests completed successfully!');

  } catch (error) {
    console.error('❌ Email test failed:', error);
    process.exit(1);
  }
}

// Run the test
testEmailService();
