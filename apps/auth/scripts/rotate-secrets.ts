#!/usr/bin/env bun

/**
 * Secret Rotation Script
 * 
 * This script helps rotate secrets in production environments.
 * It generates new secrets and provides instructions for safe rotation.
 * 
 * Run with: bun run scripts/rotate-secrets.ts
 */

import { generateSecrets } from './generate-secrets';
import { randomBytes } from 'crypto';

interface RotationPlan {
  secrets: ReturnType<typeof generateSecrets>;
  rotationSteps: string[];
  rollbackSteps: string[];
  validationSteps: string[];
}

function generateRotationPlan(): RotationPlan {
  const newSecrets = generateSecrets();
  
  const rotationSteps = [
    '1. Generate new secrets (completed)',
    '2. Backup current secrets to secure location',
    '3. Update secrets in your secret management system (Vault, GitHub Actions, etc.)',
    '4. Deploy new secrets to staging environment',
    '5. Test authentication flows in staging',
    '6. Deploy new secrets to production environment',
    '7. Monitor application logs for any authentication errors',
    '8. Verify all services are working correctly',
    '9. Update any external integrations that use these secrets',
    '10. Document the rotation in your security log'
  ];
  
  const rollbackSteps = [
    '1. Revert to previous secrets in your secret management system',
    '2. Redeploy application with old secrets',
    '3. Verify application is working correctly',
    '4. Investigate and fix any issues that caused the need for rollback',
    '5. Plan new rotation attempt with fixes applied'
  ];
  
  const validationSteps = [
    '1. Test user registration with new secrets',
    '2. Test user login with new secrets',
    '3. Test token refresh functionality',
    '4. Test protected endpoints with new tokens',
    '5. Verify audit logs are being generated correctly',
    '6. Check that external integrations are working',
    '7. Monitor application performance and error rates',
    '8. Verify security headers are being set correctly'
  ];
  
  return {
    secrets: newSecrets,
    rotationSteps,
    rollbackSteps,
    validationSteps
  };
}

function displayRotationPlan(plan: RotationPlan): void {
  console.log('🔄 Secret Rotation Plan');
  console.log('=====================================');
  console.log('');
  console.log('⚠️  CRITICAL: This will invalidate all existing sessions and tokens!');
  console.log('   Plan the rotation during low-traffic periods.');
  console.log('   Notify users if necessary.');
  console.log('');
  
  console.log('🔐 New Secrets Generated:');
  console.log('=====================================');
  console.log(`JWT_SECRET=${plan.secrets.jwtSecret}`);
  console.log(`ENCRYPTION_KEY=${plan.secrets.encryptionKey}`);
  console.log(`SESSION_SECRET=${plan.secrets.sessionSecret}`);
  console.log(`API_KEY=${plan.secrets.apiKey}`);
  console.log(`WEBHOOK_SECRET=${plan.secrets.webhookSecret}`);
  console.log('');
  
  console.log('📋 Rotation Steps:');
  console.log('=====================================');
  plan.rotationSteps.forEach((step, index) => {
    console.log(`${step}`);
  });
  console.log('');
  
  console.log('✅ Validation Steps:');
  console.log('=====================================');
  plan.validationSteps.forEach((step, index) => {
    console.log(`${step}`);
  });
  console.log('');
  
  console.log('🔄 Rollback Plan (if needed):');
  console.log('=====================================');
  plan.rollbackSteps.forEach((step, index) => {
    console.log(`${step}`);
  });
  console.log('');
  
  console.log('📝 Additional Considerations:');
  console.log('=====================================');
  console.log('- Schedule rotation during maintenance window');
  console.log('- Notify users about potential brief service interruption');
  console.log('- Have rollback plan ready and tested');
  console.log('- Monitor application metrics during and after rotation');
  console.log('- Update any external systems that depend on these secrets');
  console.log('- Document rotation in security audit log');
  console.log('');
  
  console.log('⏰ Recommended Rotation Schedule:');
  console.log('=====================================');
  console.log('- JWT_SECRET: Every 90 days');
  console.log('- ENCRYPTION_KEY: Every 180 days');
  console.log('- SESSION_SECRET: Every 90 days');
  console.log('- API_KEY: Every 365 days or when compromised');
  console.log('- WEBHOOK_SECRET: Every 180 days');
  console.log('');
  
  console.log('✅ Secret rotation plan generated successfully!');
}

function generateRotationSchedule(): void {
  const now = new Date();
  const nextRotation = new Date(now.getTime() + (90 * 24 * 60 * 60 * 1000)); // 90 days
  
  console.log('📅 Secret Rotation Schedule');
  console.log('=====================================');
  console.log(`Current Date: ${now.toISOString().split('T')[0]}`);
  console.log(`Next Rotation: ${nextRotation.toISOString().split('T')[0]}`);
  console.log('');
  console.log('🔔 Set up automated reminders for:');
  console.log(`- 7 days before: ${new Date(nextRotation.getTime() - (7 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0]}`);
  console.log(`- 1 day before: ${new Date(nextRotation.getTime() - (1 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0]}`);
  console.log(`- Rotation day: ${nextRotation.toISOString().split('T')[0]}`);
  console.log('');
}

// Main execution
if (import.meta.main) {
  console.log('🔄 Generating secret rotation plan...');
  console.log('');
  
  const plan = generateRotationPlan();
  displayRotationPlan(plan);
  
  console.log('');
  generateRotationSchedule();
}

export default generateRotationPlan;
