# 🧠 TS Template 2025

> Focado em **Clean Architecture**, **Bun + Elysia**, **segurança pós-quântica (PQC)** e **observabilidade total**.

---

## 📋 **Índice**

- [Visão Geral](#-visão-geral)
- [Arquitetura](#-arquitetura)
- [Stack Tecnológico](#-stack-tecnológico)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Configuração e Setup](#-configuração-e-setup)
- [Ambientes](#-ambientes)
- [Segurança](#-segurança)
- [Observabilidade](#-observabilidade)
- [Documentação](#-documentação)
- [Docker e Deploy](#-docker-e-deploy)
- [Análise e Status](#-análise-e-status)
- [Troubleshooting](#-troubleshooting)

---

## 🎯 **Visão Geral**

O TS Template 2025 é um template moderno para desenvolvimento de APIs com foco em:

- ✅ **Clean Architecture** com separação clara de responsabilidades
- ✅ **Bun Runtime** para máxima performance
- ✅ **Elysia.js** como framework web moderno
- ✅ **Segurança Pós-Quântica** com algoritmos NIST PQC
- ✅ **Observabilidade Total** com OpenTelemetry e Pino
- ✅ **Monorepo** com Nx para gerenciamento eficiente

---

## 🏗️ **Arquitetura**

### **Clean Architecture**

```
/src
├── domain/          # Entidades, value objects e regras de negócio puras
├── application/     # Casos de uso, serviços e DTOs
├── infrastructure/  # Adaptadores, repositórios, gateways, providers
├── presentation/    # Controllers, rotas e middlewares (Elysia)
```

**Regras:**
- As dependências **fluem sempre para dentro**
- `domain` não importa nada de `application` ou `infrastructure`
- Comunicação entre microserviços via **REST + mTLS (PQC-ready)**

### **Estrutura do Monorepo**

```
/apps
  ├── auth/             # Serviço de autenticação e tokens
  ├── docs/             # Documentação centralizada da API
/libs
  ├── domain/           # Entidades compartilháveis
  ├── application/      # Casos de uso e DTOs
  ├── shared/           # Utilitários, tipos e middlewares comuns
  ├── abac/             # Policies e regras de autorização
  ├── observability/    # Logging, tracing e métricas
```

**Benefícios:**
- ✅ Builds incrementais (`nx run-many`)
- ✅ Deploy seletivo
- ✅ Reutilização e isolamento entre serviços

---

## 🧩 **Stack Tecnológico**

| Categoria     | Tecnologia / Padrão Recomendado         |
| ------------- | --------------------------------------- |
| **Runtime**   | [Bun](https://bun.sh)                   |
| **Framework** | [Elysia.js](https://elysiajs.com)       |
| **ORM**       | [Drizzle ORM](https://orm.drizzle.team) |
| **Auth**      | better-auth + PQC JWT                   |
| **Security**  | mTLS + PQC (Dilithium, Falcon, Kyber)   |
| **Observability** | OpenTelemetry + Pino                |
| **Documentation** | Scalar API Reference              |
| **Monorepo**  | Nx + Bun Workspaces                     |

> ⚠️ **Importante:** Todos os pacotes usam a **última versão LTS** para garantir estabilidade e suporte de longo prazo.

---

## 🚀 **Configuração e Setup**

### **Pré-requisitos**

- Bun 1.1.26+
- Node.js 18+ (para compatibilidade)
- Docker (opcional)

### **Instalação**

```bash
# Clone o repositório
git clone <repository-url>
cd ts-template-2025

# Instalar dependências
bun install

# Configurar ambiente
cp apps/auth/.env.example apps/auth/.env
cp apps/docs/.env.example apps/docs/.env
```

### **Comandos Principais**

```bash
# Desenvolvimento
bun run dev                    # Iniciar todos os serviços
bunx nx serve auth            # Apenas serviço de auth
bunx nx serve docs            # Apenas documentação

# Build
bun run build                 # Build de todos os apps
bunx nx build auth            # Build apenas auth
bunx nx build docs            # Build apenas docs

# Testes
bun run test                  # Todos os testes
bunx nx test auth             # Testes do auth
bun test                      # Testes com Bun nativo

# Lint
bun run lint                  # Lint de todos os projetos
bunx nx lint auth             # Lint do auth
```

---

## 🌍 **Ambientes**

### **Resumo dos Ambientes**

| Ambiente | Database | Email | Redis | Observability | Acesso |
|----------|----------|-------|-------|---------------|--------|
| **Local** | SQLite | Console | - | Console | http://localhost:80/docs |
| **Dev** | PostgreSQL (Container) | MailHog | Container | Console | http://localhost:80/docs |
| **Stage** | PostgreSQL (Container) | SMTP | Container | Console | http://auth-stage.example.com/docs |
| **Prod** | External PostgreSQL | External SMTP | External Redis | External Services | https://auth.example.com/docs |

### **Comandos de Ambiente**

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

### **Variáveis de Ambiente**

#### **Desenvolvimento**
```bash
NODE_ENV=development
LOG_LEVEL=debug
DATABASE_URL=file:./data/auth-dev.db
AUTH_SECRET=dev-secret-key
JWT_SECRET=dev-jwt-secret
```

#### **Produção**
```bash
NODE_ENV=production
LOG_LEVEL=info
DATABASE_URL=postgresql://username:password@host:5432/auth_prod
AUTH_SECRET=your-super-secure-auth-secret
JWT_SECRET=your-super-secure-jwt-secret-32-chars-min
```

---

## 🔐 **Segurança**

### **Autenticação e Autorização**

#### **Better-Auth Integration**
- ✅ Configuração moderna com OTP/WebAuthn
- ✅ Refresh tokens automáticos
- ✅ OAuth providers (Google, GitHub)
- ✅ Email verification

#### **ABAC (Attribute-Based Access Control)**
- ✅ Policies centralizadas em `/libs/abac/`
- ✅ Regras por atributo, não por papel fixo
- ✅ Integração com `@casl/ability`

### **Criptografia Pós-Quântica (PQC)**

#### **JWT Pós-Quântico**
- ✅ **Dilithium3** (Recomendado - Level 3)
- ✅ **Dilithium5** (Alta Segurança - Level 5)
- ✅ **Falcon1024** (Compacto - Level 5)
- ✅ **Modo Híbrido** (Máxima Segurança)

#### **Hash de Senhas PQC**
- ✅ **Argon2id** (Recomendado)
- ✅ **Scrypt** (PQC-Resistant)
- ✅ **PBKDF2 + PQC Enhancement**
- ✅ **Modo Híbrido** (Argon2id + Scrypt)

### **mTLS (Mutual TLS)**

#### **Configuração**
```bash
# Local/Dev (mTLS desabilitado)
MTLS_ENABLED=false
PQC_ENABLED=false

# Stage/Prod (mTLS habilitado)
MTLS_ENABLED=true
PQC_ENABLED=true
PQC_HYBRID_MODE=true
```

#### **Gerenciamento de Certificados**
```bash
# Gerar todos os certificados
./scripts/cert-manager.sh -a generate -t all

# Verificar certificados
./scripts/cert-manager.sh -a verify -t all

# Renovar certificados
./scripts/cert-manager.sh -a renew -t all -d 730
```

### **Secret Management**

#### **Desenvolvimento**
```bash
# Copiar template
cp apps/auth/.env.example apps/auth/.env

# Configurar secrets de desenvolvimento
JWT_SECRET=dev_jwt_secret_key_32_chars_long_12345678901234567890
ENCRYPTION_KEY=dev_encryption_key_32_chars_long_12345678901234567890
```

#### **Produção**
- ✅ **GitHub Actions Secrets** para CI/CD
- ✅ **HashiCorp Vault** para secrets centralizados
- ✅ **AWS Secrets Manager** para cloud
- ✅ **Rotação automatizada** de secrets

---

## 📊 **Observabilidade**

### **Logging Estruturado (Pino)**

#### **Características**
- ✅ **Logs estruturados** em formato JSON
- ✅ **Integração com OpenTelemetry** (traceId/spanId)
- ✅ **Logs especializados** (security, audit, performance)
- ✅ **Redação automática** de dados sensíveis
- ✅ **Configuração por ambiente**

#### **Uso**
```typescript
import { logger } from '../infrastructure/logging/enhanced-logger';

// Logs básicos
logger.info('User logged in', { userId: '123', email: 'user@example.com' });
logger.error('Login failed', error, { userId: '123', attempt: 3 });

// Logs especializados
logger.security('Failed login attempt', { email: 'user@example.com', ip: '192.168.1.1' });
logger.audit('USER_LOGIN', { userId: '123', email: 'user@example.com' });
logger.performance('database_query', 45, { query: 'SELECT * FROM users' });

// Child logger
const userLogger = logger.child({ userId: '123' });
userLogger.info('Processing user request');
```

### **Tracing Distribuído (OpenTelemetry)**

#### **Configuração**
```typescript
// apps/auth/src/infrastructure/observability/opentelemetry.ts
export class OpenTelemetryService {
  private initialize(): void {
    this.tracer = trace.getTracer('auth-service', '1.0.0');
    this.meter = metrics.getMeter('auth-service', '1.0.0');
  }
}
```

#### **Uso**
```typescript
// Span manual
const span = openTelemetryService.createSpan('user-authentication');
span.setAttributes({
  'user.id': userId,
  'auth.method': 'password'
});

// Span com contexto automático
await openTelemetryService.withSpan('process-login', async () => {
  const user = await authenticateUser(credentials);
  openTelemetryService.addSpanEvent('user-authenticated', { userId: user.id });
});

// Métricas
const requestCounter = openTelemetryService.createCounter('http_requests_total');
requestCounter.add(1, { endpoint: '/auth/login', method: 'POST' });
```

### **Health Checks**

```bash
# Health check básico
curl http://localhost:3333/health

# Health check de performance
curl http://localhost:3333/health/performance

# Health check de observabilidade
curl http://localhost:3333/health/observability
```

---

## 📚 **Documentação**

### **Documentação Gateway**

O serviço de documentação (`/apps/docs`) atua como um **Documentation API Gateway**, fornecendo:

- ✅ **Service Discovery** com registry dinâmico
- ✅ **Dashboard & Analytics** com estatísticas
- ✅ **Interface Moderna** com Scalar API Reference
- ✅ **Gateway Features** com roteamento dinâmico

### **Acesso à Documentação**

- **Main Gateway**: http://localhost:3001/docs
- **Auth Service**: http://localhost:3001/docs/auth
- **API Service**: http://localhost:3001/docs/api
- **Worker Service**: http://localhost:3001/docs/worker
- **Services Registry**: http://localhost:3001/docs/api/services

### **API Endpoints Documentados**

#### **🔐 Autenticação (`/auth`)**
- `POST /auth/signup` - Registro de usuário
- `POST /auth/signin` - Login de usuário
- `POST /auth/signout` - Logout de usuário
- `POST /auth/refresh` - Renovação de token
- `GET /auth/session` - Informações da sessão

#### **📋 Auditoria (`/audit`)**
- `GET /audit/logs` - Listar logs de auditoria
- `GET /audit/logs/:id` - Obter log específico
- `GET /audit/logs/user/:userId` - Logs por usuário

#### **🏥 Saúde (`/health`)**
- `GET /health` - Verificação básica de saúde
- `GET /health/performance` - Métricas de performance

---

## 🐳 **Docker e Deploy**

### **Arquitetura de Containers**

#### **Multi-Stage Build**
- ✅ **Stage 1 (Builder)**: Compila a aplicação com todas as dependências
- ✅ **Stage 2 (Runtime)**: Imagem otimizada apenas com runtime necessário
- ✅ **Base Image**: `oven/bun:1-alpine` para máxima eficiência

#### **Segurança**
- ✅ **Non-root user**: Executa como usuário `bun` (UID 1001)
- ✅ **Minimal dependencies**: Apenas pacotes essenciais
- ✅ **Health checks**: Verificação automática de saúde
- ✅ **Labels**: Metadados para rastreabilidade

### **Scripts de Automação**

```bash
# Build de imagens
./scripts/docker-build.sh
./scripts/docker-build.sh -a auth -t v1.0.0
./scripts/docker-build.sh -a auth -t v1.0.0 -p

# Execução de containers
./scripts/docker-run.sh
./scripts/docker-run.sh -d
./scripts/docker-run.sh -e .env.production

# Limpeza de recursos
./scripts/docker-cleanup.sh -i
./scripts/docker-cleanup.sh -a
./scripts/docker-cleanup.sh -a -f
```

### **Docker Compose**

```bash
# Produção
docker-compose up -d
docker-compose down
docker-compose logs -f auth

# Desenvolvimento
docker-compose -f docker-compose.dev.yml up -d
docker-compose -f docker-compose.dev.yml down
docker-compose -f docker-compose.dev.yml up -d --build
```

### **Serviços Disponíveis**

#### **Core Services**
- **auth**: Serviço de autenticação (porta 3333)
- **postgres**: Banco de dados PostgreSQL (porta 5432)
- **redis**: Cache e sessões (porta 6379)

#### **Development Services**
- **mailhog**: Servidor de email para testes (porta 8025)
- **traefik**: Reverse proxy (porta 80, 8080)

#### **Monitoring Services** (opcional)
- **prometheus**: Métricas (porta 9090)
- **grafana**: Visualização (porta 3000)
- **loki**: Logs (porta 3100)

---

## 📊 **Análise e Status**

### **Estado da Implementação**

O sistema está **80% implementado** com uma base sólida, mas possui várias funcionalidades **incompletas**, **simplificadas** ou **não funcionais**.

### **✅ O QUE ESTÁ COMPLETO E FUNCIONAL**

#### **1. Sistema de Logging Enterprise** ⭐ - **95% completo**
- ✅ Pino Enhanced Logger com OpenTelemetry
- ✅ Logs estruturados e especializados
- ✅ Migração completa de 157 console.log

#### **2. Criptografia PQC** ⭐ - **90% completo**
- ✅ Algoritmos NIST PQC implementados
- ✅ Hash Argon2id robusto
- ✅ JWT PQC com Dilithium3/Falcon1024

#### **3. Arquitetura Clean** ⭐ - **85% completo**
- ✅ Separação de camadas bem implementada
- ✅ Injeção de dependências
- ✅ Interfaces bem definidas

### **⚠️ O QUE ESTÁ INCOMPLETO OU SIMPLIFICADO**

#### **🔴 CRÍTICO - Sistema de Autenticação (60% completo)**
- **Better-Auth**: Configurado mas não integrado funcionalmente
- **Refresh Tokens**: Lógica simplificada, não valida adequadamente
- **OAuth**: Configurado mas desabilitado
- **Duplicação**: Duas implementações de auth routes

#### **🟡 ALTO - Notificações (30% completo)**
- **Email Service**: Apenas console logging, não envia emails reais
- **SMS Service**: Não implementado (apenas TODO)

#### **🟡 ALTO - Banco de Dados (50% completo)**
- **Schema/Migrations**: Ausentes (pasta schemas vazia)
- **Indexes**: Não implementados
- **Constraints**: Básicas

### **📊 MÉTRICAS ATUAIS**

| Categoria | Status | Completude | Qualidade |
|-----------|--------|------------|-----------|
| **Logging** | ✅ Completo | 95% | ⭐⭐⭐⭐⭐ |
| **PQC Security** | ✅ Completo | 90% | ⭐⭐⭐⭐⭐ |
| **Architecture** | ✅ Completo | 85% | ⭐⭐⭐⭐ |
| **Observability** | ✅ Completo | 80% | ⭐⭐⭐⭐ |
| **Authentication** | ⚠️ Incompleto | 60% | ⭐⭐⭐ |
| **Notifications** | ⚠️ Incompleto | 30% | ⭐⭐ |
| **Database** | ⚠️ Incompleto | 50% | ⭐⭐ |
| **Cache** | ⚠️ Incompleto | 40% | ⭐⭐ |
| **Security** | ⚠️ Incompleto | 70% | ⭐⭐⭐ |
| **Tests** | ⚠️ Incompleto | 40% | ⭐⭐ |

### **📋 PLANO DE CORREÇÃO PRIORITÁRIO**

#### **🔴 CRÍTICO (Semana 1)**
1. Unificar sistema de autenticação
2. Implementar email service real
3. Corrigir refresh token logic

#### **🟡 ALTO (Semana 2)**
4. Implementar schema e migrations
5. Melhorar rate limiting
6. Implementar cache distribuído

#### **🟢 MÉDIO (Semana 3)**
7. Completar testes
8. Melhorar mTLS
9. Otimizar logs

---

## 🚨 **Troubleshooting**

### **Problemas Comuns**

#### **1. Container não inicia**
```bash
# Verificar logs
docker logs ts-template-2025-auth

# Verificar configuração
docker inspect ts-template-2025-auth

# Verificar recursos
docker stats ts-template-2025-auth
```

#### **2. Health check falha**
```bash
# Verificar conectividade
docker exec ts-template-2025-auth curl localhost:3333/health

# Verificar portas
docker port ts-template-2025-auth

# Verificar processos
docker exec ts-template-2025-auth ps aux
```

#### **3. Logs não aparecem**
```bash
# Verificar nível de log
echo $LOG_LEVEL

# Verificar configuração
echo $USE_CONSOLE_LOGGER

# Ativar logs de debug
LOG_LEVEL=debug bun run dev
```

#### **4. Performance lenta**
```bash
# Verificar recursos
docker stats

# Verificar logs de performance
docker logs ts-template-2025-auth | grep "Slow request"

# Verificar métricas
curl http://localhost:3333/health/performance
```

#### **5. PQC não funciona**
```bash
# Verificar se PQC está habilitado
echo $PQC_ENABLED

# Verificar bibliotecas instaladas
bun list | grep node-forge

# Usar modo híbrido
export PQC_HYBRID_MODE=true
```

### **Comandos de Debug**

```bash
# Validar configuração de ambiente
bun run src/main.ts

# Verificar status da observabilidade
curl http://localhost:3333/health/observability

# Verificar certificados
./scripts/cert-manager.sh -a verify -t all

# Verificar espaço Docker
docker system df
```

---

## 🎯 **Próximos Passos**

### **Curto Prazo (1-2 semanas)**
- [ ] **Completar autenticação** - Unificar sistema de auth
- [ ] **Implementar email service** - Integração real com SMTP
- [ ] **Database schema** - Migrations e indexes
- [ ] **Testes completos** - Aumentar coverage para 80%+

### **Médio Prazo (1-2 meses)**
- [ ] **Cache distribuído** - Integração Redis
- [ ] **Rate limiting robusto** - Por endpoint e usuário
- [ ] **mTLS real** - Validação de certificados
- [ ] **CI/CD completo** - GitHub Actions

### **Longo Prazo (3-6 meses)**
- [ ] **Multi-architecture builds** - ARM64 support
- [ ] **Kubernetes manifests** - Deploy em K8s
- [ ] **Monitoring stack** - Prometheus + Grafana
- [ ] **Security scanning** - Automatizado

---

## 📚 **Referências**

### **Documentação Oficial**
- [Bun Documentation](https://bun.sh/docs)
- [Elysia.js Documentation](https://elysiajs.com/)
- [Drizzle ORM Documentation](https://orm.drizzle.team/)
- [Nx Documentation](https://nx.dev/)

### **Segurança**
- [NIST Post-Quantum Cryptography Standards](https://csrc.nist.gov/projects/post-quantum-cryptography)
- [OWASP Secret Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)

### **Observabilidade**
- [OpenTelemetry Documentation](https://opentelemetry.io/docs/)
- [Pino Documentation](https://getpino.io/)
- [Structured Logging Best Practices](https://www.sumologic.com/glossary/structured-logging/)

---

## 🆘 **Suporte**

Se você encontrar problemas:

1. **Verifique este README** primeiro
2. **Revise os logs** da aplicação
3. **Valide sua configuração** de ambiente
4. **Teste com os scripts** fornecidos
5. **Entre em contato** com a equipe de desenvolvimento

---

## 📄 **Licença**

MIT License - veja o arquivo LICENSE para detalhes.

---

**🎉 TS Template 2025 - Pronto para o futuro da computação quântica!**

O sistema oferece uma base sólida com logging enterprise, criptografia PQC e arquitetura bem estruturada, preparado para evoluir e se adaptar às necessidades modernas de desenvolvimento.