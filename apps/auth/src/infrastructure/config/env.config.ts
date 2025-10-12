import { config } from 'dotenv';
import { join } from 'path';
import { logger } from '../logging/enhanced-logger';

// Load environment variables from .env file
config({ path: join(process.cwd(), '.env') });

export interface EnvConfig {
  // Database
  database: {
    url: string;
    host: string;
    port: number;
    name: string;
    user: string;
    password: string;
  };
  
  // Authentication
  auth: {
    jwtSecret: string;
    accessTokenExpiresIn: string;
    refreshTokenExpiresIn: string;
    audience: string;
    issuer: string;
    bcryptRounds: number;
  };
  
  // Server
  server: {
    port: number;
    host: string;
    nodeEnv: string;
    corsOrigin: string;
  };
  
  // Rate Limiting
  rateLimit: {
    requests: number;
    windowMs: number;
  };
  
  // Logging
  logging: {
    level: string;
    format: string;
    verbose: boolean;
  };
  
  // OpenTelemetry
  otel: {
    serviceName: string;
    serviceVersion: string;
    endpoint: string;
  };
  
  // External Services
  services: {
    email: {
      apiKey: string;
      from: string;
      fromName: string;
    };
    sms: {
      apiKey: string;
      from: string;
    };
  };
  
  // Security
  security: {
    encryptionKey: string;
    corsAllowedOrigins: string[];
    corsAllowedMethods: string[];
    corsAllowedHeaders: string[];
    helmetCspEnabled: boolean;
    helmetHstsEnabled: boolean;
  };
  
  // Feature Flags
  features: {
    enableRegistration: boolean;
    enableEmailVerification: boolean;
    enableSmsVerification: boolean;
    enableSocialLogin: boolean;
    enable2FA: boolean;
  };
  
  // Compliance
  compliance: {
    auditLogEnabled: boolean;
    auditLogRetentionDays: number;
    gdprComplianceMode: boolean;
    dataRetentionDays: number;
  };
  
  // Development
  development: {
    debug: string;
    enableSwagger: boolean;
    enableOpenApi: boolean;
  };
}

function getEnvVar(key: string, defaultValue?: string): string {
  const value = process.env[key];
  if (!value && defaultValue === undefined) {
    throw new Error(`Environment variable ${key} is required but not set`);
  }
  return value || defaultValue!;
}

function getEnvNumber(key: string, defaultValue?: number): number {
  const value = process.env[key];
  if (!value && defaultValue === undefined) {
    throw new Error(`Environment variable ${key} is required but not set`);
  }
  const parsed = parseInt(value || defaultValue!.toString(), 10);
  if (isNaN(parsed)) {
    throw new Error(`Environment variable ${key} must be a valid number`);
  }
  return parsed;
}

function getEnvBoolean(key: string, defaultValue?: boolean): boolean {
  const value = process.env[key];
  if (!value && defaultValue === undefined) {
    throw new Error(`Environment variable ${key} is required but not set`);
  }
  if (!value) return defaultValue!;
  return value.toLowerCase() === 'true';
}

function getEnvArray(key: string, defaultValue?: string[]): string[] {
  const value = process.env[key];
  if (!value && defaultValue === undefined) {
    throw new Error(`Environment variable ${key} is required but not set`);
  }
  if (!value) return defaultValue!;
  return value.split(',').map(item => item.trim());
}

export const envConfig: EnvConfig = {
  database: {
    url: getEnvVar('DATABASE_URL', 'postgresql://auth_user:auth_password@localhost:5432/auth_dev'),
    host: getEnvVar('DATABASE_HOST', 'localhost'),
    port: getEnvNumber('DATABASE_PORT', 5432),
    name: getEnvVar('DATABASE_NAME', 'auth_db'),
    user: getEnvVar('DATABASE_USER', 'auth_user'),
    password: getEnvVar('DATABASE_PASSWORD', 'dev_password'),
  },
  
  auth: {
    jwtSecret: getEnvVar('JWT_SECRET'),
    accessTokenExpiresIn: getEnvVar('JWT_ACCESS_TOKEN_EXPIRES_IN', '15m'),
    refreshTokenExpiresIn: getEnvVar('JWT_REFRESH_TOKEN_EXPIRES_IN', '7d'),
    audience: getEnvVar('JWT_AUDIENCE', 'api-service'),
    issuer: getEnvVar('JWT_ISSUER', 'auth-service'),
    bcryptRounds: getEnvNumber('BCRYPT_ROUNDS', 12),
  },
  
  server: {
    port: getEnvNumber('PORT', 3333),
    host: getEnvVar('HOST', 'localhost'),
    nodeEnv: getEnvVar('NODE_ENV', 'development'),
    corsOrigin: getEnvVar('CORS_ORIGIN', '*'),
  },
  
  rateLimit: {
    requests: getEnvNumber('RATE_LIMIT_REQUESTS', 100),
    windowMs: getEnvNumber('RATE_LIMIT_WINDOW_MS', 900000),
  },
  
  logging: {
    level: getEnvVar('LOG_LEVEL', 'info'),
    format: getEnvVar('LOG_FORMAT', 'json'),
    verbose: getEnvBoolean('VERBOSE_LOGGING', false),
  },
  
  otel: {
    serviceName: getEnvVar('OTEL_SERVICE_NAME', 'auth-service'),
    serviceVersion: getEnvVar('OTEL_SERVICE_VERSION', '1.0.0'),
    endpoint: getEnvVar('OTEL_EXPORTER_OTLP_ENDPOINT', 'http://localhost:4317'),
  },
  
  services: {
    email: {
      apiKey: getEnvVar('EMAIL_SERVICE_API_KEY', 'dev_email_key'),
      from: getEnvVar('EMAIL_FROM', 'noreply@localhost.dev'),
      fromName: getEnvVar('EMAIL_FROM_NAME', 'Auth Service'),
    },
    sms: {
      apiKey: getEnvVar('SMS_SERVICE_API_KEY', 'dev_sms_key'),
      from: getEnvVar('SMS_FROM', '+1234567890'),
    },
  },
  
  security: {
    encryptionKey: getEnvVar('ENCRYPTION_KEY'),
    corsAllowedOrigins: getEnvArray('CORS_ALLOWED_ORIGINS', ['http://localhost:3000', 'http://localhost:3333']),
    corsAllowedMethods: getEnvArray('CORS_ALLOWED_METHODS', ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']),
    corsAllowedHeaders: getEnvArray('CORS_ALLOWED_HEADERS', ['Content-Type', 'Authorization', 'X-Requested-With']),
    helmetCspEnabled: getEnvBoolean('HELMET_CSP_ENABLED', false),
    helmetHstsEnabled: getEnvBoolean('HELMET_HSTS_ENABLED', false),
  },
  
  features: {
    enableRegistration: getEnvBoolean('ENABLE_REGISTRATION', true),
    enableEmailVerification: getEnvBoolean('ENABLE_EMAIL_VERIFICATION', false),
    enableSmsVerification: getEnvBoolean('ENABLE_SMS_VERIFICATION', false),
    enableSocialLogin: getEnvBoolean('ENABLE_SOCIAL_LOGIN', false),
    enable2FA: getEnvBoolean('ENABLE_2FA', false),
  },
  
  compliance: {
    auditLogEnabled: getEnvBoolean('AUDIT_LOG_ENABLED', true),
    auditLogRetentionDays: getEnvNumber('AUDIT_LOG_RETENTION_DAYS', 365),
    gdprComplianceMode: getEnvBoolean('GDPR_COMPLIANCE_MODE', false),
    dataRetentionDays: getEnvNumber('DATA_RETENTION_DAYS', 2555),
  },
  
  development: {
    debug: getEnvVar('DEBUG', 'auth:*'),
    enableSwagger: getEnvBoolean('ENABLE_SWAGGER', true),
    enableOpenApi: getEnvBoolean('ENABLE_OPENAPI', true),
  },
};

// Validate critical environment variables
export function validateEnvConfig(): void {
  const requiredVars = [
    'JWT_SECRET',
    'ENCRYPTION_KEY',
  ];
  
  const missingVars = requiredVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
  }
  
  // Validate JWT secret strength
  if (envConfig.auth.jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters long');
  }
  
  // Validate encryption key strength
  if (envConfig.security.encryptionKey.length < 32) {
    throw new Error('ENCRYPTION_KEY must be at least 32 characters long');
  }
  
  // Validate bcrypt rounds
  if (envConfig.auth.bcryptRounds < 10 || envConfig.auth.bcryptRounds > 15) {
    logger.warn('BCRYPT_ROUNDS should be between 10 and 15 for optimal security/performance balance');
  }
  
  logger.info('✅ Environment configuration validated successfully');
}

// Export individual configs for convenience
export const databaseConfig = envConfig.database;
export const authConfig = envConfig.auth;
export const serverConfig = envConfig.server;
export const rateLimitConfig = envConfig.rateLimit;
export const loggingConfig = envConfig.logging;
export const otelConfig = envConfig.otel;
export const servicesConfig = envConfig.services;
export const securityConfig = envConfig.security;
export const featuresConfig = envConfig.features;
export const complianceConfig = envConfig.compliance;
export const developmentConfig = envConfig.development;
