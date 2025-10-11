# 📊 Observabilidade - Auth Service

Este documento descreve a implementação de observabilidade no Auth Service, incluindo logging estruturado, tracing distribuído e métricas.

## 🏗️ **Arquitetura de Observabilidade**

### **1. Logging Estruturado (Pino)**

O serviço utiliza **Pino** para logging estruturado com as seguintes características:

- ✅ **Logs estruturados** em formato JSON
- ✅ **Integração com OpenTelemetry** (traceId/spanId)
- ✅ **Serialização de erros** automática
- ✅ **Contexto de serviço** (nome, versão, ambiente)
- ✅ **Níveis de log** configuráveis

#### **Configuração:**

```typescript
// apps/auth/src/infrastructure/logging/pino-logger.ts
export class PinoLogger implements Logger {
  constructor() {
    this.logger = pino({
      level: process.env.LOG_LEVEL || 'info',
      base: {
        service: 'auth-service',
        version: '1.0.0',
        environment: process.env.NODE_ENV || 'development'
      },
      formatters: {
        log: (object) => {
          // Adiciona contexto OpenTelemetry
          const activeSpan = trace.getActiveSpan();
          if (activeSpan) {
            const spanContext = activeSpan.spanContext();
            return {
              ...object,
              traceId: spanContext.traceId,
              spanId: spanContext.spanId,
              traceFlags: spanContext.traceFlags
            };
          }
          return object;
        }
      }
    });
  }
}
```

#### **Uso:**

```typescript
// Logging básico
logger.info('User logged in', { userId: '123', email: 'user@example.com' });

// Logging de erro
logger.error('Login failed', error, { userId: '123', attempt: 3 });

// Child logger
const childLogger = logger.child({ operation: 'user-registration' });
childLogger.info('Registration started', { email: 'new@example.com' });
```

### **2. Tracing Distribuído (OpenTelemetry)**

O serviço implementa **OpenTelemetry** para tracing distribuído:

- ✅ **Spans automáticos** para requisições HTTP
- ✅ **Contexto de trace** propagado entre operações
- ✅ **Atributos customizados** para spans
- ✅ **Eventos de span** para marcos importantes
- ✅ **Métricas** integradas

#### **Configuração:**

```typescript
// apps/auth/src/infrastructure/observability/opentelemetry.ts
export class OpenTelemetryService {
  private initialize(): void {
    this.tracer = trace.getTracer('auth-service', '1.0.0');
    this.meter = metrics.getMeter('auth-service', '1.0.0');
  }
}
```

#### **Uso:**

```typescript
// Span manual
const span = openTelemetryService.createSpan('user-authentication');
span.setAttributes({
  'user.id': userId,
  'auth.method': 'password'
});

// Span com contexto automático
await openTelemetryService.withSpan('process-login', async () => {
  // Operação que será rastreada
  const user = await authenticateUser(credentials);
  openTelemetryService.addSpanEvent('user-authenticated', { userId: user.id });
});

// Métricas
const requestCounter = openTelemetryService.createCounter('http_requests_total');
requestCounter.add(1, { endpoint: '/auth/login', method: 'POST' });
```

### **3. Middleware de Observabilidade**

O middleware captura automaticamente:

- ✅ **Requisições HTTP** com spans automáticos
- ✅ **Tempo de resposta** e status codes
- ✅ **Erros** com stack traces
- ✅ **Métricas** de performance
- ✅ **Contexto de usuário** quando disponível

#### **Implementação:**

```typescript
// apps/auth/src/presentation/middlewares/observability.middleware.ts
export const observabilityMiddleware = new Elysia({ name: 'observability' })
  .derive(({ request, set }) => {
    const startTime = Date.now();
    const span = openTelemetryService.createSpan(`HTTP ${method} ${pathname}`, {
      attributes: {
        'http.method': method,
        'http.url': request.url,
        'http.route': pathname,
        'service.name': 'auth-service'
      }
    });
    
    return { span, startTime, requestInfo: { method, url, pathname } };
  })
  .onAfterHandle(({ span, startTime, set }) => {
    const responseTime = Date.now() - startTime;
    span.setAttributes({
      'http.status_code': set.status || 200,
      'http.response_time': responseTime
    });
    span.end();
  });
```

## 🔧 **Configuração**

### **Variáveis de Ambiente:**

```bash
# Logging
LOG_LEVEL=info                    # debug, info, warn, error
NODE_ENV=production               # development, production

# OpenTelemetry (opcional)
OTEL_SERVICE_NAME=auth-service
OTEL_SERVICE_VERSION=1.0.0
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4317
```

### **Health Checks:**

```bash
# Verificar status da observabilidade
curl http://localhost:3001/health/observability

# Resposta:
{
  "status": "healthy",
  "provider": "opentelemetry",
  "traceId": "abc123...",
  "spanId": "def456...",
  "timestamp": "2025-01-11T22:54:05.216Z"
}
```

## 📈 **Métricas Disponíveis**

### **HTTP Metrics:**

- `http_requests_total` - Total de requisições HTTP
- `http_request_duration_ms` - Duração das requisições
- `http_active_connections` - Conexões ativas

### **Auth Metrics:**

- `auth_login_attempts_total` - Tentativas de login
- `auth_registrations_total` - Registros de usuários
- `auth_token_refreshes_total` - Renovações de token

### **System Metrics:**

- `database_connections_active` - Conexões de banco ativas
- `cache_hits_total` - Hits no cache
- `cache_misses_total` - Misses no cache

## 🧪 **Testando a Observabilidade**

### **Script de Teste:**

```bash
# Executar testes de observabilidade
bun run test:observability
```

### **Teste Manual:**

```bash
# Fazer requisições e verificar logs
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"123456","name":"Test User"}'

# Verificar logs estruturados no console
# Verificar spans no OpenTelemetry (se configurado)
```

## 📊 **Exemplo de Log Estruturado**

```json
{
  "level": "info",
  "time": 1760223115181,
  "service": "auth-service",
  "version": "1.0.0",
  "environment": "production",
  "traceId": "abc123def456",
  "spanId": "def456ghi789",
  "userId": "user-123",
  "action": "USER_LOGIN",
  "http.method": "POST",
  "http.url": "/auth/login",
  "http.status_code": 200,
  "http.response_time": 150,
  "msg": "User logged in successfully"
}
```

## 🔍 **Troubleshooting**

### **Problemas Comuns:**

1. **Logs não aparecem:**
   - Verificar `LOG_LEVEL` environment variable
   - Verificar se o logger está sendo inicializado corretamente

2. **Spans não são criados:**
   - Verificar se OpenTelemetry está inicializado
   - Verificar se o middleware está sendo aplicado

3. **Métricas não são registradas:**
   - Verificar se o meter está configurado
   - Verificar se as métricas estão sendo chamadas

### **Debug:**

```bash
# Ativar logs de debug
LOG_LEVEL=debug bun run dev

# Verificar status da observabilidade
curl http://localhost:3001/health/observability
```

## 🚀 **Próximos Passos**

- [ ] **Integração com Jaeger/Zipkin** para visualização de traces
- [ ] **Prometheus metrics** para métricas customizadas
- [ ] **Alertas** baseados em métricas
- [ ] **Dashboard** de observabilidade
- [ ] **Log aggregation** com ELK Stack

---

**Observabilidade implementada com sucesso!** 🎉

O Auth Service agora possui logging estruturado, tracing distribuído e métricas integradas para monitoramento completo da aplicação.
