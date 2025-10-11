#!/usr/bin/env bun

/**
 * Secret Generation Script
 * 
 * This script generates secure secrets for production use.
 * Run with: bun run scripts/generate-secrets.ts
 */

import { randomBytes, randomUUID } from 'crypto';

interface GeneratedSecrets {
  jwtSecret: string;
  encryptionKey: string;
  sessionSecret: string;
  apiKey: string;
  webhookSecret: string;
}

function generateSecureSecret(length: number = 64): string {
  return randomBytes(length).toString('hex');
}

function generateUUID(): string {
  return randomUUID();
}

function generateApiKey(): string {
  const prefix = 'ak_';
  const randomPart = generateSecureSecret(32);
  return `${prefix}${randomPart}`;
}

function generateWebhookSecret(): string {
  const prefix = 'whsec_';
  const randomPart = generateSecureSecret(32);
  return `${prefix}${randomPart}`;
}

export function generateSecrets(): GeneratedSecrets {
  return {
    jwtSecret: generateSecureSecret(64), // 128 characters
    encryptionKey: generateSecureSecret(32), // 64 characters
    sessionSecret: generateSecureSecret(32), // 64 characters
    apiKey: generateApiKey(),
    webhookSecret: generateWebhookSecret(),
  };
}

function displaySecrets(secrets: GeneratedSecrets): void {
  console.log('🔐 Generated Secure Secrets');
  console.log('=====================================');
  console.log('');
  console.log('⚠️  IMPORTANT: Store these secrets securely!');
  console.log('   - Add them to your GitHub Actions secrets');
  console.log('   - Store them in your secret management system (Vault, etc.)');
  console.log('   - Never commit them to version control');
  console.log('');
  console.log('📋 Copy these values to your production environment:');
  console.log('');
  console.log(`JWT_SECRET=${secrets.jwtSecret}`);
  console.log(`ENCRYPTION_KEY=${secrets.encryptionKey}`);
  console.log(`SESSION_SECRET=${secrets.sessionSecret}`);
  console.log(`API_KEY=${secrets.apiKey}`);
  console.log(`WEBHOOK_SECRET=${secrets.webhookSecret}`);
  console.log('');
  console.log('🔧 Additional production configuration:');
  console.log('');
  console.log('NODE_ENV=production');
  console.log('LOG_LEVEL=info');
  console.log('LOG_FORMAT=json');
  console.log('VERBOSE_LOGGING=false');
  console.log('ENABLE_SWAGGER=false');
  console.log('ENABLE_OPENAPI=false');
  console.log('HELMET_CSP_ENABLED=true');
  console.log('HELMET_HSTS_ENABLED=true');
  console.log('GDPR_COMPLIANCE_MODE=true');
  console.log('');
  console.log('✅ Secrets generated successfully!');
}

function validateSecrets(secrets: GeneratedSecrets): boolean {
  const errors: string[] = [];
  
  if (secrets.jwtSecret.length < 64) {
    errors.push('JWT_SECRET must be at least 64 characters long');
  }
  
  if (secrets.encryptionKey.length < 64) {
    errors.push('ENCRYPTION_KEY must be at least 64 characters long');
  }
  
  if (secrets.sessionSecret.length < 64) {
    errors.push('SESSION_SECRET must be at least 64 characters long');
  }
  
  if (!secrets.apiKey.startsWith('ak_')) {
    errors.push('API_KEY must start with "ak_"');
  }
  
  if (!secrets.webhookSecret.startsWith('whsec_')) {
    errors.push('WEBHOOK_SECRET must start with "whsec_"');
  }
  
  if (errors.length > 0) {
    console.error('❌ Secret validation failed:');
    errors.forEach(error => console.error(`   - ${error}`));
    return false;
  }
  
  return true;
}

// Main execution
if (import.meta.main) {
  console.log('🔐 Generating secure secrets for production...');
  console.log('');
  
  const secrets = generateSecrets();
  
  if (validateSecrets(secrets)) {
    displaySecrets(secrets);
  } else {
    console.error('❌ Failed to generate valid secrets');
    process.exit(1);
  }
}

export default generateSecrets;
