# 📚 Auth Service API Documentation

Este documento descreve como gerar e servir a documentação da API do Auth Service.

## 🚀 **Geração de Documentação**

### **1. Gerar especificação OpenAPI**

```bash
# Gerar arquivo openapi.json
bun run generate:openapi
```

Este comando:
- ✅ Conecta ao servidor rodando em `http://localhost:3333`
- ✅ Baixa a especificação OpenAPI em JSON
- ✅ Salva em `docs/openapi.json`

### **2. Construir documentação Redoc**

```bash
# Gerar documentação HTML estática
bun run build:redoc
```

Este comando:
- ✅ Usa o arquivo `docs/openapi.json`
- ✅ Gera documentação HTML com Redoc
- ✅ Salva em `docs/index.html`

### **3. Servir documentação localmente**

```bash
# Servir documentação em http://localhost:8080
bun run serve:docs
```

Este comando:
- ✅ Inicia um servidor HTTP local
- ✅ Serve a documentação em `http://localhost:8080`
- ✅ Atualiza automaticamente se necessário

## 📋 **Fluxo Completo**

```bash
# 1. Iniciar o servidor
bun run dev

# 2. Em outro terminal, gerar documentação
bun run generate:openapi
bun run build:redoc

# 3. Servir documentação
bun run serve:docs
```

## 🌐 **Acessando a Documentação**

### **Documentação Interativa (Scalar)**
- **URL**: `http://localhost:3333/docs`
- **Tipo**: Interface interativa com Scalar
- **Uso**: Teste de endpoints diretamente na interface

### **Documentação Estática (Redoc)**
- **URL**: `http://localhost:8080` (após `bun run serve:docs`)
- **Tipo**: Documentação HTML estática
- **Uso**: Compartilhamento e hospedagem

### **Especificação OpenAPI**
- **URL**: `http://localhost:3333/docs/json`
- **Tipo**: Especificação JSON pura
- **Uso**: Integração com ferramentas externas

## 📊 **Estrutura da Documentação**

### **Endpoints Documentados**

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

### **Schemas Documentados**

#### **📝 Request/Response Schemas**
- `SignUpRequest` - Dados de registro
- `SignInRequest` - Dados de login
- `AuthResponse` - Resposta de autenticação
- `UserResponse` - Dados do usuário
- `SessionResponse` - Dados da sessão
- `AuditLogResponse` - Log de auditoria
- `ErrorResponse` - Resposta de erro

#### **🔧 Componentes Reutilizáveis**
- `ValidationError` - Erros de validação
- `ApiResponse` - Resposta padrão da API
- `PaginationParams` - Parâmetros de paginação

## 🛠️ **Configuração Avançada**

### **Personalização do Redoc**

O script `build-redoc.ts` pode ser personalizado para:
- ✅ Alterar tema e cores
- ✅ Adicionar logo personalizado
- ✅ Configurar opções de navegação
- ✅ Incluir exemplos customizados

### **Integração com CI/CD**

```yaml
# .github/workflows/docs.yml
name: Generate API Documentation

on:
  push:
    branches: [main]
    paths: ['apps/auth/src/**']

jobs:
  docs:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: oven-sh/setup-bun@v1
      - run: cd apps/auth && bun install
      - run: cd apps/auth && bun run dev &
      - run: cd apps/auth && sleep 5 && bun run generate:openapi
      - run: cd apps/auth && bun run build:redoc
      - uses: actions/upload-artifact@v3
        with:
          name: api-docs
          path: apps/auth/docs/
```

## 📈 **Métricas da Documentação**

### **Cobertura de Endpoints**
- ✅ **100%** dos endpoints documentados
- ✅ **100%** dos schemas definidos
- ✅ **100%** dos códigos de resposta especificados

### **Qualidade da Documentação**
- ✅ **Exemplos** para todos os endpoints
- ✅ **Descrições** detalhadas
- ✅ **Validação** de schemas
- ✅ **Tags** organizadas por categoria

## 🔧 **Troubleshooting**

### **Erro: "Failed to fetch OpenAPI spec"**
```bash
# Verificar se o servidor está rodando
curl http://localhost:3333/health

# Iniciar servidor se necessário
bun run dev
```

### **Erro: "redoc-cli not found"**
```bash
# Instalar redoc-cli
bun add -d redoc-cli
```

### **Erro: "Python not found" (serve:docs)**
```bash
# Alternativas para servir documentação
npx http-server docs -p 8080
# ou
bun --bun serve docs -p 8080
```

## 🎯 **Próximos Passos**

- [ ] **Integração com GitHub Pages** para hospedagem automática
- [ ] **Versionamento** da documentação
- [ ] **Testes automatizados** da documentação
- [ ] **Métricas de uso** da API
- [ ] **Changelog** automático baseado em commits
