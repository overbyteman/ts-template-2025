# 🔐 Secret Management Guide

This document provides comprehensive guidance for managing secrets in the TS Template 2025 Auth Service.

## 📋 Table of Contents

- [Overview](#overview)
- [Environment Variables](#environment-variables)
- [Development Setup](#development-setup)
- [Production Deployment](#production-deployment)
- [Secret Rotation](#secret-rotation)
- [Security Best Practices](#security-best-practices)
- [Troubleshooting](#troubleshooting)

## 🎯 Overview

The Auth Service uses environment variables for configuration and secrets management. This ensures that sensitive information is not hardcoded in the application and can be easily managed across different environments.

### Key Principles

- ✅ **Never commit secrets to version control**
- ✅ **Use different secrets for each environment**
- ✅ **Rotate secrets regularly**
- ✅ **Use strong, randomly generated secrets**
- ✅ **Validate secrets on application startup**

## 🔧 Environment Variables

### Required Secrets

| Variable | Description | Example | Required |
|----------|-------------|---------|----------|
| `JWT_SECRET` | Secret key for JWT signing | `64+ character random string` | ✅ |
| `ENCRYPTION_KEY` | Key for data encryption | `64+ character random string` | ✅ |

### Database Configuration

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `DATABASE_URL` | Database connection string | `sqlite:./auth.db` | ❌ |
| `DATABASE_HOST` | Database host | `localhost` | ❌ |
| `DATABASE_PORT` | Database port | `5432` | ❌ |
| `DATABASE_NAME` | Database name | `auth_db` | ❌ |
| `DATABASE_USER` | Database user | `auth_user` | ❌ |
| `DATABASE_PASSWORD` | Database password | `dev_password` | ❌ |

### Authentication Configuration

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `JWT_ACCESS_TOKEN_EXPIRES_IN` | Access token expiry | `15m` | ❌ |
| `JWT_REFRESH_TOKEN_EXPIRES_IN` | Refresh token expiry | `7d` | ❌ |
| `JWT_AUDIENCE` | JWT audience | `api-service` | ❌ |
| `JWT_ISSUER` | JWT issuer | `auth-service` | ❌ |
| `BCRYPT_ROUNDS` | Bcrypt salt rounds | `12` | ❌ |

### Server Configuration

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `PORT` | Server port | `3333` | ❌ |
| `HOST` | Server host | `localhost` | ❌ |
| `NODE_ENV` | Environment | `development` | ❌ |
| `CORS_ORIGIN` | CORS origin | `*` | ❌ |

## 🚀 Development Setup

### 1. Copy Environment Template

```bash
cd apps/auth
cp env.example .env
```

### 2. Configure Development Secrets

Edit `.env` file with development values:

```bash
# Development secrets (DO NOT USE IN PRODUCTION)
JWT_SECRET=dev_jwt_secret_key_32_chars_long_12345678901234567890
ENCRYPTION_KEY=dev_encryption_key_32_chars_long_12345678901234567890

# Development settings
NODE_ENV=development
LOG_LEVEL=debug
VERBOSE_LOGGING=true
ENABLE_SWAGGER=true
```

### 3. Start Development Server

```bash
bun run dev
```

## 🏭 Production Deployment

### 1. Generate Production Secrets

```bash
bun run scripts/generate-secrets.ts
```

This will generate secure, random secrets for production use.

### 2. Store Secrets Securely

#### GitHub Actions Secrets

Add the generated secrets to your GitHub repository:

1. Go to repository Settings → Secrets and variables → Actions
2. Add each secret as a repository secret:

```
JWT_SECRET=<generated-secret>
ENCRYPTION_KEY=<generated-secret>
DATABASE_URL=<production-database-url>
# ... other secrets
```

#### HashiCorp Vault

```bash
# Store secrets in Vault
vault kv put secret/auth-service \
  jwt_secret="<generated-secret>" \
  encryption_key="<generated-secret>" \
  database_url="<production-database-url>"
```

#### AWS Secrets Manager

```bash
# Store secrets in AWS Secrets Manager
aws secretsmanager create-secret \
  --name "auth-service/secrets" \
  --secret-string '{
    "JWT_SECRET": "<generated-secret>",
    "ENCRYPTION_KEY": "<generated-secret>",
    "DATABASE_URL": "<production-database-url>"
  }'
```

### 3. Deploy with Secrets

The deployment workflow will automatically use the stored secrets:

```yaml
# .github/workflows/deploy.yml
env:
  JWT_SECRET: ${{ secrets.JWT_SECRET }}
  ENCRYPTION_KEY: ${{ secrets.ENCRYPTION_KEY }}
  # ... other secrets
```

## 🔄 Secret Rotation

### 1. Generate Rotation Plan

```bash
bun run scripts/rotate-secrets.ts
```

This will generate new secrets and provide a detailed rotation plan.

### 2. Execute Rotation

Follow the rotation steps provided by the script:

1. **Backup current secrets**
2. **Update secrets in your secret management system**
3. **Deploy to staging environment**
4. **Test authentication flows**
5. **Deploy to production**
6. **Monitor application logs**
7. **Validate all functionality**

### 3. Rotation Schedule

| Secret | Rotation Frequency | Reason |
|--------|-------------------|---------|
| JWT_SECRET | Every 90 days | Security best practice |
| ENCRYPTION_KEY | Every 180 days | Long-term data protection |
| SESSION_SECRET | Every 90 days | Session security |
| API_KEY | Every 365 days | External integrations |
| WEBHOOK_SECRET | Every 180 days | Webhook security |

## 🛡️ Security Best Practices

### 1. Secret Generation

- ✅ Use cryptographically secure random generators
- ✅ Generate secrets with sufficient entropy (64+ characters)
- ✅ Use different secrets for each environment
- ✅ Never reuse secrets across applications

### 2. Secret Storage

- ✅ Use dedicated secret management systems
- ✅ Encrypt secrets at rest and in transit
- ✅ Implement access controls and audit logging
- ✅ Regularly backup and test secret recovery

### 3. Secret Usage

- ✅ Validate secrets on application startup
- ✅ Use environment variables, not hardcoded values
- ✅ Implement proper error handling for missing secrets
- ✅ Log secret usage (without exposing values)

### 4. Secret Rotation

- ✅ Rotate secrets regularly
- ✅ Plan rotations during low-traffic periods
- ✅ Test rotation procedures in staging
- ✅ Have rollback plans ready
- ✅ Monitor applications during rotation

## 🔍 Troubleshooting

### Common Issues

#### 1. Missing Environment Variables

**Error**: `Environment variable JWT_SECRET is required but not set`

**Solution**: Ensure all required environment variables are set in your `.env` file or deployment environment.

#### 2. Weak Secrets

**Error**: `JWT_SECRET must be at least 32 characters long`

**Solution**: Generate stronger secrets using the provided scripts:

```bash
bun run scripts/generate-secrets.ts
```

#### 3. Invalid Secret Format

**Error**: `API_KEY must start with "ak_"`

**Solution**: Use the provided secret generation functions that ensure proper formatting.

#### 4. Secret Rotation Issues

**Error**: Authentication failures after secret rotation

**Solution**: 
1. Verify new secrets are correctly deployed
2. Check application logs for specific errors
3. Test authentication flows manually
4. Rollback if necessary using the rollback plan

### Debugging Commands

```bash
# Validate environment configuration
bun run src/main.ts

# Generate new secrets
bun run scripts/generate-secrets.ts

# Create rotation plan
bun run scripts/rotate-secrets.ts

# Check environment variables (development only)
cat .env
```

## 📚 Additional Resources

- [OWASP Secret Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- [HashiCorp Vault Documentation](https://www.vaultproject.io/docs)
- [AWS Secrets Manager Documentation](https://docs.aws.amazon.com/secretsmanager/)
- [GitHub Actions Secrets Documentation](https://docs.github.com/en/actions/security-guides/encrypted-secrets)

## 🆘 Support

If you encounter issues with secret management:

1. Check this documentation first
2. Review application logs for specific error messages
3. Validate your environment configuration
4. Test with the provided scripts
5. Contact the development team with detailed error information

---

**Remember**: Security is everyone's responsibility. Always follow security best practices and never compromise on secret management.
