# 🧠 TS Template 2025

> Focado em **Clean Architecture**, **Bun + Elysia**, **segurança pós-quântica (PQC)** e **observabilidade total**.

---

## 🧩 **1. Core Stack**

| Categoria     | Tecnologia / Padrão Recomendado         |
| ------------- | --------------------------------------- |
| **Runtime**   | [Bun](https://bun.sh)                   |
| **Framework** | [Elysia.js](https://elysiajs.com)       |
| **ORM**       | [Drizzle ORM](https://orm.drizzle.team) |

> ⚠️ **Importante:** Todos os pacotes devem usar a **última versão LTS (Long Term Support)** disponível para garantir estabilidade e suporte de longo prazo.

---

## 🧱 **2. Arquitetura**

**Padrão:** Clean Architecture

```
/src
├── domain/          # Entidades, value objects e regras de negócio puras
├── application/     # Casos de uso, serviços e DTOs
├── infrastructure/  # Adaptadores, repositórios, gateways, providers
├── presentation/    # Controllers, rotas e middlewares (Elysia)
```

**Regras:**

* As dependências **fluem sempre para dentro**.
* `domain` não importa nada de `application` ou `infrastructure`.
* Comunicação entre microserviços via **REST + mTLS (PQC-ready)**.

---

## 🧭 **3. Monorepo**

**Gerenciadores:**

* [Nx](https://nx.dev)
* [Bun Workspaces](https://bun.sh/docs/install/workspaces)

**Estrutura atual:**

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
✅ Builds incrementais (`nx run-many`)
✅ Deploy seletivo
✅ Reutilização e isolamento entre serviços

---

## 🔐 **4. Serviço de Autenticação (`/apps/auth`)**

### Objetivo

Gerenciar **usuários**, **tokens**, **refresh**, **mTLS**, e **WebAuthn**.

### Stack

| Camada      | Tecnologia  | Função                                  |
| ----------- | ----------- | --------------------------------------- |
| Framework   | Elysia.js   | Endpoints e middlewares                 |
| ORM         | Drizzle ORM | Persistência de usuários e tokens       |
| Auth Engine | better-auth | Autenticação moderna com OTP / WebAuthn |
| Security    | mTLS + PQC  | Comunicação entre serviços              |

### Estrutura

```
/apps/auth
├── src/
│   ├── domain/
│   ├── application/
│   ├── infrastructure/
│   │   ├── db/
│   │   ├── repositories/
│   │   ├── certs/
│   ├── presentation/
│   │   ├── routes/
│   │   ├── middlewares/
│   └── main.ts
└── Dockerfile
```

---

## ⚖️ **5. Autorização (ABAC)**

**Modelo:** Attribute-Based Access Control
**Biblioteca:** `@casl/ability`

* Policies centralizadas em `/libs/abac/`
* Cada app importa apenas as abilities necessárias
* Regras por *atributo*, não por papel fixo

---

## 🔑 **6. Segredos**

* `.env` local para desenvolvimento
* `.env.example` para referência
* Secrets em produção: **Vault / GitHub Actions Secrets**
* Rotação automatizada recomendada

---

## 🚀 **7. CI/CD**

**Pipeline:** GitHub Actions + Nx affected

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: oven-sh/setup-bun@v1
        with:
          bun-version: 1.1.26
      - run: bun install
      - run: bunx nx affected --target=build --parallel=3
      - run: bunx nx affected --target=test --parallel=3
```

---

## 📊 **8. Observabilidade**

| Categoria             | Ferramenta    | Observações                           |
| --------------------- | ------------- | ------------------------------------- |
| **Tracing / Metrics** | OpenTelemetry | Spans distribuídos entre apps         |
| **Logging**           | Pino          | JSON structured logs + traceId/spanId |

> Logs devem sempre incluir: `traceId`, `spanId`, `userId` (quando aplicável)

---

## 📘 **9. Documentação de API**

Gerada automaticamente via **Elysia + OpenAPI Plugin**
Visualização com **Scalar API Reference**:

```bash
bunx nx serve docs
```

Acesso: `http://localhost:3001/docs`

---

## 🐳 **10. Containers**

**Imagem base:** `oven/bun:1-alpine`

**Exemplo multi-stage:**

```dockerfile
FROM oven/bun:1-alpine AS builder
WORKDIR /app
COPY . .
RUN bun install && bun run build

FROM oven/bun:1-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
EXPOSE 3000
CMD ["bun", "run", "start"]
```

---

## 🧭 **11. Passos para Implementação**

### 🪜 **Etapa 1 — Setup do Monorepo**

```bash
bunx create-nx-workspace@latest ts-template-2025 --preset=empty
cd ts-template-2025
bun install
```

Configurar workspaces no `package.json`:

```json
{
  "workspaces": [
    "apps/*",
    "libs/*"
  ]
}
```

---

### 🪜 **Etapa 2 — Criar libs de domínio e compartilhadas**

```bash
bunx nx generate @nx/js:lib domain
bunx nx generate @nx/js:lib application
bunx nx generate @nx/js:lib shared
bunx nx generate @nx/js:lib abac
bunx nx generate @nx/js:lib observability
```

---

### 🪜 **Etapa 3 — Criar primeiro serviço (Auth)**

```bash
bunx nx generate @nx/js:app auth
cd apps/auth
bun init
```

Instalar dependências:

```bash
# Sempre use @latest para garantir versões LTS mais recentes
bun add elysia@^1.4.10 drizzle-orm@^0.44.6 better-auth@^1.3.27 @casl/ability@^6.7.3
bun add @opentelemetry/api@^1.9.0 pino@^10.0.0 pino-pretty@^13.1.2
bun add -d @elysiajs/cors@^1.4.0 typescript@^5
```

> 💡 **Dica:** Use `bun add <package>@latest` para garantir a versão mais recente e estável de cada pacote.

---

### 🪜 **Etapa 4 — Estruturar Clean Architecture**

```
/src/domain
/src/application
/src/infrastructure
/src/presentation
```

Configurar `tsconfig.json`:

```json
"paths": {
  "@domain/*": ["src/domain/*"],
  "@application/*": ["src/application/*"],
  "@infrastructure/*": ["src/infrastructure/*"],
  "@presentation/*": ["src/presentation/*"]
}
```

---

### 🪜 **Etapa 5 — Criar rotas iniciais**

`src/presentation/routes/auth.routes.ts`:

```ts
import { Elysia } from "elysia";

export const authRoutes = new Elysia({ prefix: "/auth" })
  .post("/register", ({ body }) => "register user")
  .post("/login", ({ body }) => "login user")
  .post("/refresh", () => "refresh token");
```

---

### 🪜 **Etapa 6 — Configurar banco com Drizzle**

`src/infrastructure/db.ts`:

```ts
import { drizzle } from 'drizzle-orm/bun-sqlite';
import { Database } from 'bun:sqlite';
const sqlite = new Database('auth.db');
export const db = drizzle(sqlite);
```

Rodar migrações com `drizzle-kit`.

---

### 🪜 **Etapa 7 — Implementar better-auth**

Configurar provedores:

```ts
import { BetterAuth } from "better-auth";
export const auth = new BetterAuth({
  secret: process.env.AUTH_SECRET!,
  jwtExpiresIn: "15m",
  refreshToken: true
});
```

Integrar com rotas `login`, `refresh` e `introspect`.

---

### 🪜 **Etapa 8 — mTLS + PQC**

Gerar certificados locais:

```bash
mkdir src/infrastructure/certs
openssl genrsa -out src/infrastructure/certs/server.key 4096
openssl req -new -x509 -key src/infrastructure/certs/server.key -out src/infrastructure/certs/server.crt -days 365
```

> Para PQC: usar chaves híbridas (Dilithium, Falcon) conforme suporte OpenSSL ou libs específicas.

---

### 🪜 **Etapa 9 — Observabilidade**

Adicionar middlewares para log e tracing:

```ts
import pino from "pino";
import { trace } from "@opentelemetry/api";

export const logger = pino({
  transport: { target: "pino-pretty" },
  base: { service: "auth" }
});
```

---

### 🪜 **Etapa 10 — Build e Container**

```bash
bun run build
docker build -t ts-template-2025-auth .
docker run -p 3000:3000 ts-template-2025-auth
```

---

### 🪜 **Etapa 11 — Integração Nx**

#### Adicionar targets no `project.json` (apps/auth/project.json):

```json
{
  "targets": {
    "build": {
      "executor": "@nx/js:build",
      "options": {
        "outputPath": "dist/apps/auth",
        "main": "src/main.ts"
      }
    },
    "lint": {
      "executor": "@nx/linter:eslint"
    },
    "test": {
      "executor": "@nx/jest:jest"
    },
    "serve": {
      "executor": "@nx/js:node",
      "options": {
        "buildTarget": "auth:build"
      }
    }
  }
}
```

---

### 🪜 **Etapa 12 — Rodar comandos Nx**

```bash
# Build de todos os apps
bunx nx run-many --target=build --all

# Rodar apenas o auth
bunx nx serve auth

# Lint + Test
bunx nx lint auth
bunx nx test auth

# Build incremental baseado em mudanças
bunx nx run-many --target=build --affected
```

---

### 🪜 **Etapa 13 — Deploy (opcional)**

Cada app deve possuir seu próprio pipeline e container.

Exemplo (Auth):

```bash
docker push ghcr.io/org/ts-template-2025-auth:latest
```

Deploy automatizado via GitHub Actions → Kubernetes, ECS ou Fly.io.

---

Perfeito. Aqui estão **as etapas a partir da 14**, dando continuidade ao plano completo de setup do monorepo com serviço de autenticação, API e observabilidade:

---

### **14. Configurar ABAC (Autorização por Atributos)**

1. Crie a lib de autorização:

   ```bash
   bunx nx g @nx/js:lib abac --directory=libs
   ```

2. Instale e configure o CASL (sempre use versão LTS):

   ```bash
   bun add @casl/ability@latest
   ```

3. Dentro de `libs/abac/src/ability.factory.ts`, defina a fábrica de habilidades:

   ```ts
   import { AbilityBuilder, Ability } from '@casl/ability';

   export function defineAbilityFor(user) {
     const { can, cannot, build } = new AbilityBuilder(Ability);

     if (user.role === 'admin') can('manage', 'all');
     else {
       can('read', 'Profile', { id: user.id });
       cannot('delete', 'User');
     }

     return build();
   }
   ```
4. Integre a verificação de políticas nos controladores (Elysia middleware):

   ```ts
   app.use(async (ctx, next) => {
     const ability = defineAbilityFor(ctx.user);
     ctx.set('ability', ability);
     await next();
   });
   ```

---

### **15. Configurar Observabilidade**

1. Instale dependências (sempre use versões LTS):

   ```bash
   bun add @opentelemetry/api@latest @opentelemetry/sdk-trace-node@latest pino@latest pino-pretty@latest
   ```

2. Crie `libs/observability/src/tracing.ts`:

   ```ts
   import { NodeTracerProvider } from '@opentelemetry/sdk-trace-node';
   import { SimpleSpanProcessor } from '@opentelemetry/sdk-trace-base';
   import { ConsoleSpanExporter } from '@opentelemetry/sdk-trace-base';

   const provider = new NodeTracerProvider();
   provider.addSpanProcessor(new SimpleSpanProcessor(new ConsoleSpanExporter()));
   provider.register();
   ```
3. Configure logs estruturados em `pino`:

   ```ts
   import pino from 'pino';
   export const logger = pino({ level: 'info', transport: { target: 'pino-pretty' } });
   ```

---

### **16. Criar documentação automática (OpenAPI + Scalar)**

1. Crie app de documentação:

   ```bash
   bunx nx generate @nx/js:app docs
   ```

2. Instale dependências (versões LTS):

   ```bash
   bun add @scalar/api-reference@^1.2.0 @elysiajs/static@^1.1.0
   ```

3. Configure em `apps/docs/src/main.ts`:

   ```ts
   import { Elysia } from 'elysia';
   import { staticPlugin } from '@elysiajs/static';
   import { ScalarApiReference } from '@scalar/api-reference';
   
   const app = new Elysia()
     .use(staticPlugin())
     .get('/docs', () => ScalarApiReference({
       spec: { url: '/api-specs/auth.json' }
     }));
   ```

---

### **17. Configurar CI/CD (GitHub Actions)**

1. Crie `.github/workflows/ci.yml`:

   ```yaml
   name: CI

   on:
     push:
       branches: [main]
     pull_request:

   jobs:
     build:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
         - uses: oven-sh/setup-bun@v1
           with:
             bun-version: 1.1.26
         - run: bun install
         - run: bunx nx run-many --target=build --parallel=3
         - run: bunx nx run-many --target=test --parallel=3
   ```

---

### **18. Configurar Containerização**

1. Crie `Dockerfile` multi-stage:

   ```dockerfile
   FROM oven/bun:1-alpine AS builder
   WORKDIR /app
   COPY . .
   RUN bun install && bun run build

   FROM oven/bun:1-alpine
   WORKDIR /app
   COPY --from=builder /app/dist ./dist
   EXPOSE 3000
   CMD ["bun", "run", "start"]
   ```
2. Teste o build:

   ```bash
   docker build -t ts-template-2025-api .
   docker run -p 3000:3000 ts-template-2025-api
   ```

---

### **19. Configurar autenticação mútua (mTLS + PQC)**

1. Gere certificados (usando OpenSSL ou CFSSL):

   ```bash
   mkdir -p apps/auth/certs
   openssl req -x509 -newkey rsa:4096 -keyout apps/auth/certs/key.pem -out apps/auth/certs/cert.pem -days 365 -nodes
   ```
2. Configure o Elysia para exigir mTLS:

   ```ts
   const server = Bun.serve({
     key: fs.readFileSync('./certs/key.pem'),
     cert: fs.readFileSync('./certs/cert.pem'),
     clientAuth: true,
   });
   ```
3. Para PQC (criptografia resistente a quânticos), use libs compatíveis como `liboqs` ou camadas híbridas TLS via `node-forge` ou `oqs-provider`.

---

### **20. Testar Integração Auth ↔ Docs**

1. Inicie os serviços:

   ```bash
  bunx nx serve auth
  bunx nx serve docs
   ```
2. Realize login e obtenha token JWT:

   ```bash
   curl -X POST http://localhost:3000/auth/signup -H 'Content-Type: application/json' -d '{"email":"user@test.com","password":"password123","name":"Test User","role":"user"}'
   ```
3. Acesse a documentação:

   ```bash
   open http://localhost:3001/docs
   ```

---

### **21. Adicionar Job Worker (opcional)**

1. Crie app `worker`:

  ```bash
  bunx nx g @nx/js:app worker
   ```
2. Use fila (ex: BullMQ, RabbitMQ ou Temporal) para processar tarefas assíncronas (envio de e-mails, sincronização, etc).

---

### **22. Testes e Qualidade**

1. O Bun já possui um test runner nativo e rápido. Não é necessário instalar dependências adicionais:

   ```bash
   # Criar estrutura de testes
   mkdir -p apps/auth/__tests__/{unit,integration}
   ```

2. Estrutura padrão:

   ```
   /apps/auth/__tests__/
     ├── unit/           # Testes unitários de domain, application
     └── integration/    # Testes de integração de API
   ```

3. Exemplo de teste (`apps/auth/__tests__/unit/user.test.ts`):

   ```ts
   import { describe, test, expect } from "bun:test";
   
   describe("User Entity", () => {
     test("should create a valid user", () => {
       const user = { id: 1, email: "test@example.com" };
       expect(user.email).toBe("test@example.com");
     });
   });
   ```

4. Execute os testes:

   ```bash
   # Rodar testes de um app específico
   cd apps/auth && bun test
   
   # Ou via Nx
   bunx nx test auth
   ```

---

### **23. Deploy**

1. Empacote com Docker:

   ```bash
   docker compose up --build
   ```
2. Ou use GitHub Actions com deploy automático para:

   * AWS ECS / Fargate
   * Fly.io
   * Railway
   * Render

---

### **24. Checklist Final**

✅ Estrutura Nx com apps (`auth`, `docs`)
✅ Clean Architecture por camadas
✅ Auth com **better-auth + mTLS/PQC**
✅ Autorização ABAC (`@casl/ability`)
✅ Observabilidade via **OpenTelemetry + Pino**
✅ Docs automáticas (Scalar/OpenAPI)
✅ CI/CD completo (GitHub Actions)
✅ Docker multi-stage otimizado

---

## ✅ **Resumo Final**

| Área            | Tecnologia / Padrão           |
| --------------- | ----------------------------- |
| Runtime         | Bun                           |
| Framework       | Elysia.js                     |
| ORM             | Drizzle ORM                   |
| Arquitetura     | Clean Architecture            |
| Monorepo        | Nx + Bun                      |
| Auth (User)     | better-auth                   |
| Auth (Service)  | mTLS + PQC                    |
| Serviço Auth    | `/apps/auth`                  |
| Serviço Docs    | `/apps/docs`                  |
| Autorização     | ABAC (@casl/ability)          |
| CI/CD           | GitHub Actions + Nx run-many  |
| Observabilidade | OpenTelemetry + Pino          |
| API Docs        | Scalar API Reference          |
| Containers      | Docker Multi-Stage            |
| Deploy          | GitHub Actions / K8s / Fly.io |

---
