# 🔐 PQC Security Implementation Guide

Este documento descreve a implementação completa de criptografia pós-quântica (PQC) no TS Template 2025, incluindo JWT e armazenamento de senhas resistentes a computação quântica.

## 📋 **Visão Geral**

### **PQC (Post-Quantum Cryptography)**
- ✅ **JWT Pós-Quântico**: Tokens assinados com algoritmos resistentes a quânticos
- ✅ **Hash de Senhas PQC**: Armazenamento seguro com algoritmos PQC
- ✅ **Algoritmos NIST**: Kyber, Dilithium, Falcon, Argon2id, Scrypt
- ✅ **Modo Híbrido**: Combina PQC com algoritmos clássicos
- ✅ **Configuração Flexível**: Ativação por ambiente

---

## 🏗️ **Arquitetura PQC**

```
┌─────────────────┐    PQC JWT + Password    ┌─────────────────┐
│   Client App    │◄─────────────────────────►│   Auth Service  │
│                 │                           │                 │
│ • PQC JWT       │                           │ • PQC JWT       │
│ • PQC Password  │                           │ • PQC Password  │
│ • Hybrid Mode   │                           │ • Hybrid Mode   │
└─────────────────┘                           └─────────────────┘
         │                                             │
         │                                             │
         ▼                                             ▼
┌─────────────────┐                           ┌─────────────────┐
│   PQC JWT       │                           │   PQC Password  │
│ • Dilithium3    │                           │ • Argon2id      │
│ • Falcon1024    │                           │ • Scrypt        │
│ • Hybrid        │                           │ • PBKDF2+PQC    │
└─────────────────┘                           └─────────────────┘
```

---

## 🔧 **Configuração**

### **1. Variáveis de Ambiente**

#### **Local/Dev (PQC desabilitado)**
```bash
# PQC Configuration
PQC_ENABLED=false
PQC_HYBRID_MODE=true

# PQC Password Configuration
PQC_PASSWORD_ALGORITHM=argon2id
PQC_PASSWORD_MEMORY_COST=65536
PQC_PASSWORD_TIME_COST=3
PQC_PASSWORD_PARALLELISM=4
PQC_PASSWORD_SALT_LENGTH=32
PQC_PASSWORD_KEY_LENGTH=64
PQC_PASSWORD_HYBRID_MODE=true

# PQC JWT Configuration
PQC_JWT_ALGORITHM=dilithium3
PQC_JWT_KEY_SIZE=4096
PQC_JWT_HYBRID_MODE=true
```

#### **Stage/Prod (PQC habilitado)**
```bash
# PQC Configuration
PQC_ENABLED=true
PQC_HYBRID_MODE=true

# PQC Password Configuration
PQC_PASSWORD_ALGORITHM=hybrid
PQC_PASSWORD_MEMORY_COST=131072
PQC_PASSWORD_TIME_COST=5
PQC_PASSWORD_PARALLELISM=8
PQC_PASSWORD_SALT_LENGTH=64
PQC_PASSWORD_KEY_LENGTH=128
PQC_PASSWORD_HYBRID_MODE=true

# PQC JWT Configuration
PQC_JWT_ALGORITHM=hybrid
PQC_JWT_KEY_SIZE=8192
PQC_JWT_HYBRID_MODE=true
```

---

## 🔐 **Algoritmos PQC Implementados**

### **JWT Pós-Quântico**

#### **Dilithium3 (Recomendado)**
```typescript
{
  algorithm: 'dilithium3',
  securityLevel: 'Level 3',
  description: 'NIST PQC Standard - Recommended for most applications',
  pqcResistant: true,
  keySize: 4096,
  signatureSize: '~2.5KB'
}
```

#### **Dilithium5 (Alta Segurança)**
```typescript
{
  algorithm: 'dilithium5',
  securityLevel: 'Level 5',
  description: 'NIST PQC Standard - High security applications',
  pqcResistant: true,
  keySize: 4096,
  signatureSize: '~3.3KB'
}
```

#### **Falcon1024 (Compacto)**
```typescript
{
  algorithm: 'falcon1024',
  securityLevel: 'Level 5',
  description: 'NIST PQC Standard - High security with smaller signatures',
  pqcResistant: true,
  keySize: 4096,
  signatureSize: '~1.3KB'
}
```

#### **Hybrid (Máxima Segurança)**
```typescript
{
  algorithm: 'hybrid',
  securityLevel: 'Level 5+',
  description: 'Combines Dilithium3 + Falcon1024 for maximum security',
  pqcResistant: true,
  keySize: 4096,
  signatureSize: '~3.8KB'
}
```

### **Hash de Senhas Pós-Quântico**

#### **Argon2id (Recomendado)**
```typescript
{
  algorithm: 'argon2id',
  securityLevel: 'High',
  description: 'Memory-hard function, winner of Password Hashing Competition',
  pqcResistant: true,
  memoryCost: 65536, // 64MB
  timeCost: 3,
  parallelism: 4
}
```

#### **Scrypt (PQC-Resistant)**
```typescript
{
  algorithm: 'scrypt',
  securityLevel: 'High',
  description: 'Memory-hard function, designed to be expensive in both time and memory',
  pqcResistant: true,
  N: 65536, // CPU/memory cost parameter
  r: 8, // Block size parameter
  p: 4 // Parallelization parameter
}
```

#### **PBKDF2 + PQC Enhancement**
```typescript
{
  algorithm: 'pbkdf2-pqc',
  securityLevel: 'High',
  description: 'PBKDF2 with high iteration count and PQC enhancements',
  pqcResistant: true,
  iterations: 100000,
  hashFunction: 'sha512',
  pqcEnhancement: true
}
```

#### **Hybrid (Máxima Segurança)**
```typescript
{
  algorithm: 'hybrid',
  securityLevel: 'Very High',
  description: 'Combines Argon2id + Scrypt for maximum security',
  pqcResistant: true,
  algorithms: ['argon2id', 'scrypt'],
  combinedSecurity: true
}
```

---

## 🛠️ **Uso da API**

### **1. Registro de Usuário com PQC**

```typescript
// POST /auth/register
{
  "email": "user@example.com",
  "password": "securePassword123",
  "name": "John Doe",
  "role": "user"
}

// Response
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "user",
      "isEmailVerified": false,
      "createdAt": "2024-01-15T10:30:00Z"
    }
  },
  "pqc": {
    "passwordAlgorithm": "argon2id",
    "securityLevel": "High",
    "pqcResistant": true
  }
}
```

### **2. Login com PQC JWT**

```typescript
// POST /auth/login
{
  "email": "user@example.com",
  "password": "securePassword123"
}

// Response
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "user"
    },
    "accessToken": {
      "token": "eyJhbGciOiJQUS1ESUxJVEhJVU0zIiwidHlwIjoiSldUIiwicHFjIjp7ImFsZ29yaXRobSI6ImRpbGl0aGl1bTMiLCJzZWN1cml0eUxldmVsIjoiTGV2ZWwgMyIsImh5YnJpZE1vZGUiOnRydWV9fQ...",
      "payload": {
        "sub": "uuid",
        "iat": 1705312200,
        "exp": 1705313100,
        "iss": "ts-template-2025-auth",
        "aud": "ts-template-2025",
        "jti": "jwt-id",
        "type": "access",
        "pqc": {
          "algorithm": "dilithium3",
          "securityLevel": "Level 3",
          "hybridMode": true
        },
        "claims": {
          "email": "user@example.com",
          "role": "user",
          "name": "John Doe"
        }
      },
      "signature": "signature-data",
      "algorithm": "dilithium3",
      "expiresAt": "2024-01-15T10:45:00Z"
    },
    "refreshToken": {
      "token": "refresh-token-data",
      "payload": {
        "type": "refresh",
        "pqc": {
          "algorithm": "dilithium3",
          "securityLevel": "Level 3",
          "hybridMode": true
        }
      },
      "expiresAt": "2024-01-22T10:30:00Z"
    }
  },
  "pqc": {
    "jwtAlgorithm": "dilithium3",
    "passwordAlgorithm": "argon2id",
    "securityLevel": "Level 3",
    "hybridMode": true,
    "pqcResistant": true
  }
}
```

### **3. Refresh Token com PQC**

```typescript
// POST /auth/refresh
{
  "refreshToken": "refresh-token-data"
}

// Response
{
  "success": true,
  "data": {
    "accessToken": {
      "token": "new-access-token",
      "algorithm": "dilithium3",
      "expiresAt": "2024-01-15T10:45:00Z"
    },
    "refreshToken": {
      "token": "new-refresh-token",
      "algorithm": "dilithium3",
      "expiresAt": "2024-01-22T10:30:00Z"
    }
  }
}
```

### **4. Verificação de Token**

```typescript
// GET /auth/me
// Header: Authorization: Bearer <access-token>

// Response
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "user"
    }
  },
  "pqc": {
    "tokenAlgorithm": "dilithium3",
    "securityLevel": "Level 3",
    "hybridMode": true,
    "pqcResistant": true
  }
}
```

---

## 🔍 **Estrutura do Banco de Dados**

### **Tabela Users (PQC)**
```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  password_algorithm TEXT NOT NULL DEFAULT 'argon2id',
  password_parameters TEXT, -- JSON string
  is_email_verified INTEGER NOT NULL DEFAULT 0,
  last_login_at INTEGER,
  created_at INTEGER NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at INTEGER NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### **Tabela Refresh Tokens (PQC)**
```sql
CREATE TABLE refresh_tokens (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  algorithm TEXT NOT NULL DEFAULT 'dilithium3',
  security_level TEXT NOT NULL DEFAULT 'Level 3',
  hybrid_mode INTEGER NOT NULL DEFAULT 0,
  expires_at INTEGER NOT NULL,
  is_revoked INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🚀 **Implementação em Produção**

### **1. Configuração de Produção**

```bash
# Produção - Máxima Segurança
export PQC_ENABLED=true
export PQC_HYBRID_MODE=true

# Password - Hybrid Mode
export PQC_PASSWORD_ALGORITHM=hybrid
export PQC_PASSWORD_MEMORY_COST=131072  # 128MB
export PQC_PASSWORD_TIME_COST=5
export PQC_PASSWORD_PARALLELISM=8
export PQC_PASSWORD_SALT_LENGTH=64
export PQC_PASSWORD_KEY_LENGTH=128

# JWT - Hybrid Mode
export PQC_JWT_ALGORITHM=hybrid
export PQC_JWT_KEY_SIZE=8192
export PQC_JWT_HYBRID_MODE=true
```

### **2. Migração de Dados**

```typescript
// Script de migração para PQC
import { PQCPasswordService } from './infrastructure/security/pqc-password.service';

async function migrateToPQC() {
  const pqcService = PQCPasswordService.getInstance();
  
  // Migrar senhas existentes para PQC
  const users = await db.select().from(users);
  
  for (const user of users) {
    if (user.passwordAlgorithm !== 'argon2id') {
      // Re-hash com PQC (requer senha original)
      // Em produção, force redefinição de senha
      console.log(`User ${user.email} needs password reset for PQC migration`);
    }
  }
}
```

### **3. Monitoramento PQC**

```typescript
// Métricas PQC
{
  "pqc_usage": {
    "jwt_algorithms": {
      "dilithium3": 1200,
      "dilithium5": 300,
      "falcon1024": 150,
      "hybrid": 50
    },
    "password_algorithms": {
      "argon2id": 1000,
      "scrypt": 200,
      "pbkdf2-pqc": 100,
      "hybrid": 50
    },
    "security_levels": {
      "Level 3": 1200,
      "Level 5": 500,
      "Level 5+": 50
    }
  },
  "performance": {
    "jwt_sign_time_ms": 45,
    "jwt_verify_time_ms": 12,
    "password_hash_time_ms": 120,
    "password_verify_time_ms": 80
  }
}
```

---

## 🛡️ **Segurança**

### **Boas Práticas**

1. **Rotação de Algoritmos**
   ```bash
   # Migrar para algoritmos mais seguros periodicamente
   export PQC_JWT_ALGORITHM=hybrid  # Dilithium3 + Falcon1024
   export PQC_PASSWORD_ALGORITHM=hybrid  # Argon2id + Scrypt
   ```

2. **Configuração de Produção**
   ```bash
   # Usar configurações de alta segurança
   export PQC_PASSWORD_MEMORY_COST=131072  # 128MB
   export PQC_PASSWORD_TIME_COST=5
   export PQC_JWT_KEY_SIZE=8192
   ```

3. **Monitoramento**
   - ✅ Logs de uso de algoritmos PQC
   - ✅ Métricas de performance
   - ✅ Alertas de falhas de verificação
   - ✅ Monitoramento de expiração de tokens

4. **Backup e Recuperação**
   - ✅ Backup de chaves PQC
   - ✅ Plano de recuperação de tokens
   - ✅ Migração gradual de algoritmos

### **Considerações de Performance**

- **JWT PQC**: 2-5x mais lento que RSA clássico
- **Password PQC**: 3-10x mais lento que bcrypt
- **Modo Híbrido**: Oferece melhor performance que PQC puro
- **Cache**: Implementar cache de verificação de tokens
- **Pool de Conexões**: Reutilizar conexões quando possível

---

## 🧪 **Testes**

### **Teste de JWT PQC**

```typescript
import { PQCJWTService } from './infrastructure/security/pqc-jwt.service';

describe('PQC JWT Service', () => {
  const jwtService = PQCJWTService.getInstance();

  test('should sign and verify JWT with Dilithium3', async () => {
    const payload = { sub: 'user123', email: 'test@example.com' };
    const result = await jwtService.sign(payload, 'access');
    
    expect(result.algorithm).toBe('dilithium3');
    expect(result.payload.pqc.securityLevel).toBe('Level 3');
    
    const verification = await jwtService.verify(result.token);
    expect(verification.valid).toBe(true);
  });

  test('should sign and verify JWT with Hybrid mode', async () => {
    const payload = { sub: 'user123', email: 'test@example.com' };
    const result = await jwtService.sign(payload, 'access');
    
    expect(result.payload.pqc.hybridMode).toBe(true);
    
    const verification = await jwtService.verify(result.token);
    expect(verification.valid).toBe(true);
  });
});
```

### **Teste de Password PQC**

```typescript
import { PQCPasswordService } from './infrastructure/security/pqc-password.service';

describe('PQC Password Service', () => {
  const passwordService = PQCPasswordService.getInstance();

  test('should hash password with Argon2id', async () => {
    const password = 'testPassword123';
    const result = await passwordService.hashPassword(password);
    
    expect(result.algorithm).toBe('argon2id');
    expect(result.salt).toBeDefined();
    expect(result.parameters.memoryCost).toBe(65536);
    
    const isValid = await passwordService.verifyPassword(password, result);
    expect(isValid).toBe(true);
  });

  test('should hash password with Hybrid mode', async () => {
    const password = 'testPassword123';
    const result = await passwordService.hashPassword(password);
    
    expect(result.algorithm).toBe('hybrid');
    expect(result.parameters.algorithms).toContain('argon2id');
    expect(result.parameters.algorithms).toContain('scrypt');
    
    const isValid = await passwordService.verifyPassword(password, result);
    expect(isValid).toBe(true);
  });
});
```

---

## 📚 **Referências**

- [NIST Post-Quantum Cryptography Standards](https://csrc.nist.gov/projects/post-quantum-cryptography)
- [Argon2 Password Hashing Competition](https://github.com/P-H-C/phc-winner-argon2)
- [Scrypt Memory-Hard Function](https://www.tarsnap.com/scrypt.html)
- [Dilithium Digital Signature](https://pq-crystals.org/dilithium/)
- [Falcon Digital Signature](https://falcon-sign.info/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)

---

## 🚨 **Troubleshooting**

### **Problemas Comuns**

1. **Performance lenta**
   ```bash
   # Reduzir configurações para desenvolvimento
   export PQC_PASSWORD_MEMORY_COST=32768  # 32MB
   export PQC_PASSWORD_TIME_COST=2
   export PQC_JWT_ALGORITHM=dilithium3  # Mais rápido que hybrid
   ```

2. **Falha na verificação de token**
   ```bash
   # Verificar configuração
   echo $PQC_JWT_ALGORITHM
   echo $PQC_JWT_HYBRID_MODE
   
   # Verificar chaves
   ls -la apps/auth/certs/
   ```

3. **Falha na verificação de senha**
   ```bash
   # Verificar algoritmo de senha
   echo $PQC_PASSWORD_ALGORITHM
   
   # Verificar parâmetros
   echo $PQC_PASSWORD_MEMORY_COST
   echo $PQC_PASSWORD_TIME_COST
   ```

4. **Erro de memória**
   ```bash
   # Reduzir uso de memória
   export PQC_PASSWORD_MEMORY_COST=16384  # 16MB
   export PQC_PASSWORD_PARALLELISM=2
   ```

5. **Migração de dados**
   ```typescript
   // Forçar redefinição de senha para PQC
   await authService.changePassword(userId, currentPassword, newPassword);
   ```
