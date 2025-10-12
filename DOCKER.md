# 🐳 Docker Containerization Guide

Este documento descreve como usar Docker para containerizar e executar o TS Template 2025.

## 🏗️ **Arquitetura de Containers**

### **Multi-Stage Build**
- ✅ **Stage 1 (Builder)**: Compila a aplicação com todas as dependências
- ✅ **Stage 2 (Runtime)**: Imagem otimizada apenas com runtime necessário
- ✅ **Base Image**: `oven/bun:1-alpine` para máxima eficiência

### **Segurança**
- ✅ **Non-root user**: Executa como usuário `bun` (UID 1001)
- ✅ **Minimal dependencies**: Apenas pacotes essenciais
- ✅ **Health checks**: Verificação automática de saúde
- ✅ **Labels**: Metadados para rastreabilidade

## 🚀 **Scripts de Automação**

### **1. Build de Imagens**

```bash
# Build básico
./scripts/docker-build.sh

# Build com tag específica
./scripts/docker-build.sh -a auth -t v1.0.0

# Build e push para registry
./scripts/docker-build.sh -a auth -t v1.0.0 -p

# Build para ARM64
./scripts/docker-build.sh --platform linux/arm64
```

### **2. Execução de Containers**

```bash
# Execução básica
./scripts/docker-run.sh

# Execução em modo detached
./scripts/docker-run.sh -d

# Execução com arquivo de ambiente
./scripts/docker-run.sh -e .env.production

# Execução com porta customizada
./scripts/docker-run.sh -p 8080
```

### **3. Limpeza de Recursos**

```bash
# Limpeza de imagens não utilizadas
./scripts/docker-cleanup.sh -i

# Limpeza completa
./scripts/docker-cleanup.sh -a

# Limpeza forçada (sem confirmação)
./scripts/docker-cleanup.sh -a -f
```

## 🐙 **Docker Compose**

### **Produção**

```bash
# Iniciar todos os serviços
docker-compose up -d

# Parar todos os serviços
docker-compose down

# Ver logs
docker-compose logs -f auth

# Escalar serviço
docker-compose up -d --scale auth=3
```

### **Desenvolvimento**

```bash
# Iniciar ambiente de desenvolvimento
docker-compose -f docker-compose.dev.yml up -d

# Parar ambiente de desenvolvimento
docker-compose -f docker-compose.dev.yml down

# Rebuild e restart
docker-compose -f docker-compose.dev.yml up -d --build
```

## 📊 **Serviços Disponíveis**

### **Core Services**
- **auth**: Serviço de autenticação (porta 3001)
- **postgres**: Banco de dados PostgreSQL (porta 5432)
- **redis**: Cache e sessões (porta 6379)

### **Development Services**
- **mailhog**: Servidor de email para testes (porta 8025)
- **traefik**: Reverse proxy (porta 80, 8080)

### **Monitoring Services** (opcional)
- **prometheus**: Métricas (porta 9090)
- **grafana**: Visualização (porta 3000)
- **loki**: Logs (porta 3100)

## 🔧 **Configuração**

### **Variáveis de Ambiente**

```bash
# Produção
NODE_ENV=production
PORT=3001
LOG_LEVEL=info
DATABASE_URL=file:./data/auth.db
AUTH_SECRET=your-secret-key
JWT_SECRET=your-jwt-secret
REFRESH_TOKEN_SECRET=your-refresh-secret

# Desenvolvimento
NODE_ENV=development
PORT=3001
LOG_LEVEL=debug
DATABASE_URL=file:./data/auth-dev.db
AUTH_SECRET=dev-secret-key
JWT_SECRET=dev-jwt-secret
REFRESH_TOKEN_SECRET=dev-refresh-secret
```

### **Volumes Persistentes**

```yaml
volumes:
  auth_data:      # Dados da aplicação
  auth_logs:      # Logs da aplicação
  postgres_data:  # Dados do PostgreSQL
  redis_data:     # Dados do Redis
```

### **Networks**

```yaml
networks:
  ts-template-network:     # Produção
  ts-template-dev-network: # Desenvolvimento
```

## 🏥 **Health Checks**

### **Aplicação**
```bash
# Health check básico
curl http://localhost:3001/health

# Health check de performance
curl http://localhost:3001/health/performance

# Health check de observabilidade
curl http://localhost:3001/health/observability
```

### **Docker Health Check**
```dockerfile
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD curl -f http://localhost:3001/health || exit 1
```

## 📈 **Monitoramento**

### **Métricas**
- **Prometheus**: `http://localhost:9090`
- **Grafana**: `http://localhost:3000` (admin/admin)

### **Logs**
- **Loki**: `http://localhost:3100`
- **Container logs**: `docker logs ts-template-2025-auth`

### **Tracing**
- **Jaeger**: Integrado com OpenTelemetry
- **Trace ID**: Incluído em todos os logs

## 🔒 **Segurança**

### **Container Security**
- ✅ **Non-root user**: UID 1001
- ✅ **Minimal base image**: Alpine Linux
- ✅ **No unnecessary packages**: Apenas runtime
- ✅ **Read-only filesystem**: Onde possível

### **Network Security**
- ✅ **Isolated networks**: Comunicação interna
- ✅ **Port exposure**: Apenas portas necessárias
- ✅ **TLS termination**: Via Traefik

### **Secret Management**
- ✅ **Environment variables**: Para configuração
- ✅ **Docker secrets**: Para produção
- ✅ **Volume encryption**: Para dados sensíveis

## 🚀 **Deploy**

### **Local Development**
```bash
# 1. Build da imagem
./scripts/docker-build.sh

# 2. Executar container
./scripts/docker-run.sh -d

# 3. Verificar saúde
curl http://localhost:3001/health
```

### **Production Deployment**
```bash
# 1. Build e push
./scripts/docker-build.sh -a auth -t v1.0.0 -p

# 2. Deploy com docker-compose
docker-compose up -d

# 3. Verificar status
docker-compose ps
```

### **Kubernetes**
```bash
# 1. Build multi-architecture
./scripts/docker-build.sh --platform linux/amd64,linux/arm64

# 2. Push para registry
./scripts/docker-build.sh -p

# 3. Deploy com Helm
helm install auth ./charts/auth
```

## 🐛 **Troubleshooting**

### **Container não inicia**
```bash
# Verificar logs
docker logs ts-template-2025-auth

# Verificar configuração
docker inspect ts-template-2025-auth

# Verificar recursos
docker stats ts-template-2025-auth
```

### **Health check falha**
```bash
# Verificar conectividade
docker exec ts-template-2025-auth curl localhost:3001/health

# Verificar portas
docker port ts-template-2025-auth

# Verificar processos
docker exec ts-template-2025-auth ps aux
```

### **Performance issues**
```bash
# Verificar recursos
docker stats

# Verificar logs de performance
docker logs ts-template-2025-auth | grep "Slow request"

# Verificar métricas
curl http://localhost:3001/health/performance
```

## 📚 **Comandos Úteis**

### **Docker**
```bash
# Listar imagens
docker images ts-template-2025-*

# Listar containers
docker ps -a | grep ts-template-2025

# Limpar recursos
docker system prune -a

# Verificar espaço
docker system df
```

### **Docker Compose**
```bash
# Ver status
docker-compose ps

# Ver logs
docker-compose logs -f

# Executar comando
docker-compose exec auth bun --version

# Backup volumes
docker run --rm -v ts-template-2025_auth_data:/data -v $(pwd):/backup alpine tar czf /backup/auth-data.tar.gz -C /data .
```

## 🎯 **Próximos Passos**

- [ ] **Multi-architecture builds** para ARM64
- [ ] **Kubernetes manifests** para deploy
- [ ] **Helm charts** para gerenciamento
- [ ] **CI/CD integration** com GitHub Actions
- [ ] **Monitoring stack** completo
- [ ] **Backup automation** para volumes
- [ ] **Security scanning** automatizado
- [ ] **Performance testing** em containers
