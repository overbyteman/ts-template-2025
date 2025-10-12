# 🌍 Environment Configuration Guide

Este documento descreve a configuração dos 4 ambientes do TS Template 2025.

## 📋 **Resumo dos Ambientes**

| Ambiente | Database | Email | Redis | Observability | Acesso |
|----------|----------|-------|-------|---------------|--------|
| **Local** | SQLite | Console | - | Console | http://localhost:80/docs |
| **Dev** | PostgreSQL (Container) | MailHog | Container | Console | http://localhost:80/docs |
| **Stage** | PostgreSQL (Container) | SMTP | Container | Console | http://auth-stage.example.com/docs |
| **Prod** | External PostgreSQL | External SMTP | External Redis | External Services | https://auth.example.com/docs |

---

## 🏠 **Local Environment**

### **Características:**
- ✅ **Database**: SQLite (arquivo local)
- ✅ **Email**: Console output
- ✅ **Observability**: Console logs
- ✅ **Hot Reload**: Habilitado
- ✅ **Debug**: Habilitado

### **Uso:**
```bash
# Iniciar ambiente local
./scripts/environment-manager.sh -e local -a start

# Ou usando npm
npm run docker:local
```

### **Configuração:**
- **Arquivo**: `apps/auth/env.local`
- **Compose**: `docker-compose.local.yml`
- **Dockerfile**: `apps/auth/Dockerfile.local`

### **Serviços:**
- `auth-local`: Serviço de autenticação
- `traefik-local`: Reverse proxy

---

## 🛠️ **Development Environment**

### **Características:**
- ✅ **Database**: PostgreSQL (container)
- ✅ **Email**: MailHog (container)
- ✅ **Redis**: Container
- ✅ **Hot Reload**: Habilitado
- ✅ **Debug**: Habilitado

### **Uso:**
```bash
# Iniciar ambiente de desenvolvimento
./scripts/environment-manager.sh -e dev -a start

# Ou usando npm
npm run docker:dev
```

### **Configuração:**
- **Arquivo**: `apps/auth/env.dev`
- **Compose**: `docker-compose.dev.yml`
- **Dockerfile**: `apps/auth/Dockerfile.dev`

### **Serviços:**
- `auth-dev`: Serviço de autenticação
- `postgres-dev`: Banco PostgreSQL
- `redis-dev`: Cache Redis
- `mailhog-dev`: Servidor de email
- `traefik-dev`: Reverse proxy

### **Acessos:**
- **API**: http://localhost:80/docs
- **MailHog**: http://localhost:8025
- **Traefik Dashboard**: http://localhost:8080

---

## 🎭 **Staging Environment**

### **Características:**
- ✅ **Database**: PostgreSQL (container)
- ✅ **Email**: SMTP externo
- ✅ **Redis**: Container
- ✅ **Logs**: Estruturados
- ✅ **Performance**: Otimizada

### **Uso:**
```bash
# Iniciar ambiente de staging
./scripts/environment-manager.sh -e stage -a start

# Ou usando npm
npm run docker:stage
```

### **Configuração:**
- **Arquivo**: `apps/auth/env.stage`
- **Compose**: `docker-compose.stage.yml`
- **Dockerfile**: `apps/auth/Dockerfile` (produção)

### **Serviços:**
- `auth-stage`: Serviço de autenticação
- `postgres-stage`: Banco PostgreSQL
- `redis-stage`: Cache Redis
- `traefik-stage`: Reverse proxy

### **Variáveis de Ambiente:**
```bash
# Configurar antes de iniciar
export DB_PASSWORD=your-stage-password
export AUTH_SECRET=your-stage-auth-secret
export JWT_SECRET=your-stage-jwt-secret
export REFRESH_TOKEN_SECRET=your-stage-refresh-secret
export ENCRYPTION_KEY=your-stage-encryption-key
export SMTP_HOST=your-smtp-host
export SMTP_PORT=587
export SMTP_USER=your-smtp-user
export SMTP_PASS=your-smtp-password
export CORS_ORIGIN=https://your-stage-frontend.com
export REDIS_URL=redis://redis:6379
export REDIS_PASSWORD=your-redis-password
```

---

## 🚀 **Production Environment**

### **Características:**
- ✅ **Database**: External PostgreSQL (AWS RDS, Google Cloud SQL, etc.)
- ✅ **Email**: External SMTP (SendGrid, AWS SES, etc.)
- ✅ **Redis**: External (AWS ElastiCache, Redis Cloud, etc.)
- ✅ **Observability**: External (DataDog, New Relic, Sentry, etc.)
- ✅ **SSL/TLS**: Let's Encrypt
- ✅ **Performance**: Máxima otimização

### **Uso:**
```bash
# Iniciar ambiente de produção
./scripts/environment-manager.sh -e prod -a start

# Ou usando npm
npm run docker:prod
```

### **Configuração:**
- **Arquivo**: `apps/auth/env.prod`
- **Exemplo**: `apps/auth/env.prod.example`
- **Compose**: `docker-compose.prod.yml`
- **Dockerfile**: `apps/auth/Dockerfile` (produção)

### **Serviços:**
- `auth-prod`: Serviço de autenticação
- `traefik-prod`: Load balancer/Reverse proxy

### **Serviços Externos Necessários:**

#### **🗄️ Database (PostgreSQL)**
```bash
# AWS RDS
DATABASE_URL=postgresql://username:password@your-db-host.amazonaws.com:5432/auth_prod

# Google Cloud SQL
DATABASE_URL=postgresql://username:password@your-db-host.google.com:5432/auth_prod

# Azure Database
DATABASE_URL=postgresql://username:password@your-db-host.postgres.database.azure.com:5432/auth_prod
```

#### **📧 Email (SMTP)**
```bash
# SendGrid
EMAIL_PROVIDER=sendgrid
SENDGRID_API_KEY=your-sendgrid-api-key

# AWS SES
EMAIL_PROVIDER=ses
AWS_SES_REGION=us-east-1
AWS_SES_ACCESS_KEY=your-aws-access-key
AWS_SES_SECRET_KEY=your-aws-secret-key

# SMTP Genérico
EMAIL_PROVIDER=smtp
SMTP_HOST=smtp.your-provider.com
SMTP_PORT=587
SMTP_USER=your-username
SMTP_PASS=your-password
```

#### **🔄 Redis (Cache)**
```bash
# AWS ElastiCache
REDIS_URL=rediss://username:password@your-redis-host.cache.amazonaws.com:6380

# Redis Cloud
REDIS_URL=rediss://username:password@your-redis-host.redis-cloud.com:12345

# Azure Cache
REDIS_URL=rediss://username:password@your-redis-host.redis.cache.windows.net:6380
```

#### **📊 Observability**
```bash
# DataDog
DATADOG_API_KEY=your-datadog-api-key
OTEL_EXPORTER_OTLP_ENDPOINT=https://api.datadoghq.com/api/v2/otlp

# New Relic
NEW_RELIC_LICENSE_KEY=your-newrelic-license-key

# Sentry
SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id
```

### **Variáveis de Ambiente Obrigatórias:**
```bash
# Database
export DATABASE_URL=postgresql://username:password@host:5432/auth_prod
export DB_HOST=your-db-host
export DB_PASSWORD=your-secure-password

# Authentication
export AUTH_SECRET=your-super-secure-auth-secret
export JWT_SECRET=your-super-secure-jwt-secret-32-chars-min
export REFRESH_TOKEN_SECRET=your-super-secure-refresh-secret-32-chars-min
export ENCRYPTION_KEY=your-super-secure-encryption-key-32-chars

# Email
export EMAIL_PROVIDER=sendgrid
export SENDGRID_API_KEY=your-sendgrid-api-key

# Redis
export REDIS_URL=rediss://username:password@host:6380
export REDIS_PASSWORD=your-redis-password

# Security
export CORS_ORIGIN=https://your-frontend-domain.com

# SSL
export ACME_EMAIL=admin@your-domain.com
```

---

## 🛠️ **Comandos Úteis**

### **Gerenciamento de Ambientes:**
```bash
# Iniciar ambiente
./scripts/environment-manager.sh -e <env> -a start

# Parar ambiente
./scripts/environment-manager.sh -e <env> -a stop

# Reiniciar ambiente
./scripts/environment-manager.sh -e <env> -a restart

# Ver status
./scripts/environment-manager.sh -e <env> -a status

# Ver logs
./scripts/environment-manager.sh -e <env> -a logs
```

### **Comandos NPM:**
```bash
# Local
npm run docker:local
npm run docker:local:down

# Development
npm run docker:dev
npm run docker:dev:down

# Staging
npm run docker:stage
npm run docker:stage:down

# Production
npm run docker:prod
npm run docker:prod:down
```

### **Comandos Docker Compose:**
```bash
# Local
docker-compose -f docker-compose.local.yml up -d
docker-compose -f docker-compose.local.yml down

# Development
docker-compose -f docker-compose.dev.yml up -d
docker-compose -f docker-compose.dev.yml down

# Staging
docker-compose -f docker-compose.stage.yml up -d
docker-compose -f docker-compose.stage.yml down

# Production
docker-compose -f docker-compose.prod.yml up -d
docker-compose -f docker-compose.prod.yml down
```

---

## 🔧 **Configuração de Serviços Externos**

### **AWS RDS (PostgreSQL)**
1. Criar instância RDS PostgreSQL
2. Configurar security groups
3. Obter endpoint e credenciais
4. Configurar variáveis de ambiente

### **SendGrid (Email)**
1. Criar conta SendGrid
2. Gerar API key
3. Configurar domínio
4. Configurar variáveis de ambiente

### **AWS ElastiCache (Redis)**
1. Criar cluster ElastiCache Redis
2. Configurar security groups
3. Obter endpoint
4. Configurar variáveis de ambiente

### **DataDog (Observability)**
1. Criar conta DataDog
2. Obter API key
3. Configurar integração OpenTelemetry
4. Configurar variáveis de ambiente

---

## 🚨 **Considerações de Segurança**

### **Produção:**
- ✅ Use secrets management (AWS Secrets Manager, Azure Key Vault, etc.)
- ✅ Configure SSL/TLS
- ✅ Use HTTPS em produção
- ✅ Configure CORS adequadamente
- ✅ Use rate limiting
- ✅ Configure firewall
- ✅ Monitore logs de segurança

### **Staging:**
- ✅ Use senhas diferentes de produção
- ✅ Configure CORS para domínio de staging
- ✅ Use SSL se possível
- ✅ Monitore logs

### **Desenvolvimento:**
- ✅ Use senhas de desenvolvimento
- ✅ Não exponha dados sensíveis
- ✅ Use CORS localhost

---

## 📊 **Monitoramento**

### **Health Checks:**
- **Local**: http://localhost:3001/health
- **Dev**: http://localhost:3001/health
- **Stage**: http://auth-stage.example.com/health
- **Prod**: https://auth.example.com/health

### **Documentação:**
- **Local**: http://localhost:80/docs
- **Dev**: http://localhost:80/docs
- **Stage**: http://auth-stage.example.com/docs
- **Prod**: https://auth.example.com/docs

### **Dashboards:**
- **Traefik**: http://localhost:8080 (todos os ambientes)
- **MailHog**: http://localhost:8025 (apenas dev)
