# 🔐 mTLS + PQC Configuration Guide

Este documento descreve a configuração de autenticação mútua (mTLS) e criptografia pós-quântica (PQC) no TS Template 2025.

## 📋 **Visão Geral**

### **mTLS (Mutual TLS)**
- ✅ **Autenticação mútua**: Cliente e servidor se autenticam mutuamente
- ✅ **Certificados X.509**: Usando certificados digitais
- ✅ **Integração Elysia**: Configuração nativa no servidor
- ✅ **Middleware personalizado**: Validação e logging de certificados

### **PQC (Post-Quantum Cryptography)**
- ✅ **Algoritmos NIST**: Kyber, Dilithium, Falcon, SPHINCS+
- ✅ **Modo híbrido**: Combina PQC com algoritmos clássicos
- ✅ **Fallback seguro**: Suporte a algoritmos tradicionais
- ✅ **Configuração flexível**: Ativação por ambiente

---

## 🏗️ **Arquitetura**

```
┌─────────────────┐    mTLS + PQC    ┌─────────────────┐
│   Client App    │◄─────────────────►│   Auth Service  │
│                 │                   │                 │
│ • Client Cert   │                   │ • Server Cert   │
│ • PQC Support   │                   │ • PQC Support   │
│ • CA Validation │                   │ • CA Validation │
└─────────────────┘                   └─────────────────┘
         │                                     │
         │                                     │
         ▼                                     ▼
┌─────────────────┐                   ┌─────────────────┐
│   Client Key    │                   │   Server Key    │
│ • RSA 4096      │                   │ • RSA 4096      │
│ • PQC Hybrid    │                   │ • PQC Hybrid    │
└─────────────────┘                   └─────────────────┘
```

---

## 🔧 **Configuração**

### **1. Variáveis de Ambiente**

#### **Local/Dev (mTLS desabilitado)**
```bash
# mTLS Configuration
MTLS_ENABLED=false
MTLS_REJECT_UNAUTHORIZED=true
MTLS_MIN_VERSION=TLSv1.2
MTLS_MAX_VERSION=TLSv1.3

# PQC Configuration
PQC_ENABLED=false
PQC_HYBRID_MODE=true
```

#### **Stage/Prod (mTLS habilitado)**
```bash
# mTLS Configuration
MTLS_ENABLED=true
MTLS_REJECT_UNAUTHORIZED=true
MTLS_MIN_VERSION=TLSv1.2
MTLS_MAX_VERSION=TLSv1.3

# PQC Configuration
PQC_ENABLED=true
PQC_HYBRID_MODE=true
```

### **2. Estrutura de Certificados**

```
apps/auth/certs/
├── ca-cert.pem          # Certificate Authority
├── ca-key.pem           # CA Private Key
├── server-cert.pem      # Server Certificate
├── server-key.pem       # Server Private Key
├── server-bundle.pem    # Server + CA Bundle
├── client-cert.pem      # Client Certificate
├── client-key.pem       # Client Private Key
├── client-bundle.pem    # Client + CA Bundle
├── server.csr           # Server Certificate Request
└── client.csr           # Client Certificate Request
```

---

## 🛠️ **Gerenciamento de Certificados**

### **Script de Gerenciamento**

```bash
# Gerar todos os certificados
./scripts/cert-manager.sh -a generate -t all

# Gerar apenas CA
./scripts/cert-manager.sh -a generate -t ca

# Gerar apenas servidor
./scripts/cert-manager.sh -a generate -t server

# Gerar apenas cliente
./scripts/cert-manager.sh -a generate -t client

# Verificar certificados
./scripts/cert-manager.sh -a verify -t all

# Renovar certificados (2 anos)
./scripts/cert-manager.sh -a renew -t all -d 730

# Limpar todos os certificados
./scripts/cert-manager.sh -a clean
```

### **Geração Manual**

```bash
# 1. Gerar CA
cd apps/auth/certs
openssl genrsa -out ca-key.pem 4096
openssl req -new -x509 -days 365 -key ca-key.pem -out ca-cert.pem \
  -subj "/C=BR/ST=SP/L=SaoPaulo/O=TS-Template-2025/OU=IT/CN=TS-Template-CA"

# 2. Gerar servidor
openssl genrsa -out server-key.pem 4096
openssl req -new -key server-key.pem -out server.csr \
  -subj "/C=BR/ST=SP/L=SaoPaulo/O=TS-Template-2025/OU=IT/CN=auth-service"
openssl x509 -req -days 365 -in server.csr -CA ca-cert.pem \
  -CAkey ca-key.pem -CAcreateserial -out server-cert.pem

# 3. Gerar cliente
openssl genrsa -out client-key.pem 4096
openssl req -new -key client-key.pem -out client.csr \
  -subj "/C=BR/ST=SP/L=SaoPaulo/O=TS-Template-2025/OU=IT/CN=client"
openssl x509 -req -days 365 -in client.csr -CA ca-cert.pem \
  -CAkey ca-key.pem -CAcreateserial -out client-cert.pem
```

---

## 🔐 **Algoritmos PQC Suportados**

### **Key Exchange (Troca de Chaves)**
| Algoritmo | Nível de Segurança | Descrição |
|-----------|-------------------|-----------|
| `kyber512` | Level 1 | NIST PQC Standard - Segurança básica |
| `kyber768` | Level 3 | NIST PQC Standard - **Recomendado** |
| `kyber1024` | Level 5 | NIST PQC Standard - Alta segurança |
| `ntru-hps2048509` | Level 1 | Variante NTRU |
| `ntru-hps2048677` | Level 3 | Variante NTRU |
| `ntru-hrss701` | Level 3 | Variante NTRU |

### **Signature (Assinatura Digital)**
| Algoritmo | Nível de Segurança | Descrição |
|-----------|-------------------|-----------|
| `dilithium2` | Level 2 | NIST PQC Standard - Segurança básica |
| `dilithium3` | Level 3 | NIST PQC Standard - **Recomendado** |
| `dilithium5` | Level 5 | NIST PQC Standard - Alta segurança |
| `falcon512` | Level 1 | NIST PQC Standard - Segurança básica |
| `falcon1024` | Level 5 | NIST PQC Standard - Alta segurança |
| `sphincs+-sha256-128s-simple` | Level 1 | Variante SPHINCS+ |

### **Modo Híbrido**
O modo híbrido combina algoritmos PQC com algoritmos clássicos para garantir:
- ✅ **Compatibilidade**: Funciona com sistemas legados
- ✅ **Segurança**: Proteção contra ataques quânticos
- ✅ **Performance**: Otimização de velocidade
- ✅ **Fallback**: Algoritmos clássicos como backup

---

## 🚀 **Uso em Produção**

### **1. Configuração de Ambiente**

```bash
# Produção
export MTLS_ENABLED=true
export PQC_ENABLED=true
export PQC_HYBRID_MODE=true
export MTLS_REJECT_UNAUTHORIZED=true
export MTLS_MIN_VERSION=TLSv1.3
export MTLS_MAX_VERSION=TLSv1.3
```

### **2. Certificados de Produção**

```bash
# Gerar certificados para produção (2 anos)
./scripts/cert-manager.sh -a generate -t all -d 730 -s 4096

# Verificar certificados
./scripts/cert-manager.sh -a verify -t all
```

### **3. Configuração do Load Balancer**

```yaml
# Traefik configuration
services:
  traefik-prod:
    image: traefik:v3.0
    command:
      - "--entrypoints.websecure.address=:443"
      - "--certificatesresolvers.letsencrypt.acme.tlschallenge=true"
      - "--certificatesresolvers.letsencrypt.acme.email=admin@your-domain.com"
      - "--certificatesresolvers.letsencrypt.acme.storage=/letsencrypt/acme.json"
    volumes:
      - /path/to/certs:/certs:ro
      - letsencrypt_data:/letsencrypt
```

### **4. Configuração do Cliente**

```typescript
// Cliente Node.js com mTLS
import https from 'https';
import fs from 'fs';

const clientOptions = {
  key: fs.readFileSync('client-key.pem'),
  cert: fs.readFileSync('client-cert.pem'),
  ca: fs.readFileSync('ca-cert.pem'),
  rejectUnauthorized: true,
  minVersion: 'TLSv1.3',
  maxVersion: 'TLSv1.3',
};

const response = await fetch('https://auth.example.com/api/endpoint', {
  agent: new https.Agent(clientOptions),
});
```

---

## 🔍 **Monitoramento e Logs**

### **Logs de mTLS**

```typescript
// Exemplo de log de mTLS
{
  "timestamp": "2024-01-15T10:30:00Z",
  "level": "info",
  "message": "mTLS client certificate validated",
  "mtls": {
    "enabled": true,
    "clientCertificate": {
      "subject": "CN=client, OU=IT, O=TS-Template-2025, L=SaoPaulo, ST=SP, C=BR",
      "issuer": "CN=TS-Template-CA, OU=IT, O=TS-Template-2025, L=SaoPaulo, ST=SP, C=BR",
      "serialNumber": "1234567890ABCDEF",
      "fingerprint": "SHA256:ABCDEF1234567890...",
      "validFrom": "2024-01-01T00:00:00Z",
      "validTo": "2025-01-01T00:00:00Z"
    },
    "pqcInfo": {
      "algorithm": "kyber768",
      "securityLevel": "Level 3",
      "hybridMode": true
    }
  }
}
```

### **Métricas de Segurança**

```typescript
// Métricas PQC
{
  "pqc_connections_total": 1250,
  "pqc_algorithm_usage": {
    "kyber768": 800,
    "kyber1024": 300,
    "dilithium3": 900,
    "falcon1024": 150
  },
  "mtls_validation_success": 1245,
  "mtls_validation_failure": 5,
  "certificate_expiry_days": 45
}
```

---

## 🛡️ **Segurança**

### **Boas Práticas**

1. **Rotação de Certificados**
   ```bash
   # Renovar certificados antes do vencimento
   ./scripts/cert-manager.sh -a renew -t all -d 365
   ```

2. **Validação Rigorosa**
   ```bash
   # Rejeitar certificados não autorizados
   export MTLS_REJECT_UNAUTHORIZED=true
   ```

3. **Versões TLS**
   ```bash
   # Usar apenas TLS 1.3 em produção
   export MTLS_MIN_VERSION=TLSv1.3
   export MTLS_MAX_VERSION=TLSv1.3
   ```

4. **Monitoramento**
   - ✅ Logs de validação de certificados
   - ✅ Métricas de uso de algoritmos PQC
   - ✅ Alertas de expiração de certificados
   - ✅ Monitoramento de falhas de autenticação

### **Considerações de Performance**

- **PQC**: Algoritmos PQC são mais lentos que algoritmos clássicos
- **Modo Híbrido**: Oferece melhor performance que PQC puro
- **Cache**: Implementar cache de validação de certificados
- **Pool de Conexões**: Reutilizar conexões mTLS quando possível

---

## 🧪 **Testes**

### **Teste de Conectividade mTLS**

```bash
# Testar com curl
curl -v --cert client-cert.pem --key client-key.pem \
  --cacert ca-cert.pem https://localhost:3001/health

# Testar com openssl
openssl s_client -connect localhost:3001 \
  -cert client-cert.pem -key client-key.pem \
  -CAfile ca-cert.pem -verify_return_error
```

### **Teste de Algoritmos PQC**

```typescript
// Teste de geração de chaves PQC
import { PQCConfigManager } from './infrastructure/security/pqc.config';

const pqc = PQCConfigManager.getInstance();
const keyPair = pqc.generatePQCKeyPair('kyber768');
console.log('PQC Key Pair generated:', keyPair);

// Teste de assinatura PQC
const signature = pqc.signWithPQC('test data', keyPair.privateKey, 'dilithium3');
const isValid = pqc.verifyPQCSignature('test data', signature, keyPair.publicKey, 'dilithium3');
console.log('PQC Signature valid:', isValid);
```

---

## 📚 **Referências**

- [NIST Post-Quantum Cryptography Standards](https://csrc.nist.gov/projects/post-quantum-cryptography)
- [OpenSSL Documentation](https://www.openssl.org/docs/)
- [TLS 1.3 Specification](https://tools.ietf.org/html/rfc8446)
- [Elysia.js Documentation](https://elysiajs.com/)
- [Node.js TLS Documentation](https://nodejs.org/api/tls.html)

---

## 🚨 **Troubleshooting**

### **Problemas Comuns**

1. **Certificado não encontrado**
   ```bash
   # Verificar se os certificados existem
   ls -la apps/auth/certs/
   
   # Regenerar se necessário
   ./scripts/cert-manager.sh -a generate -t all
   ```

2. **Validação de certificado falha**
   ```bash
   # Verificar validade dos certificados
   ./scripts/cert-manager.sh -a verify -t all
   
   # Verificar se o CA está correto
   openssl x509 -in apps/auth/certs/server-cert.pem -text -noout
   ```

3. **PQC não funciona**
   ```bash
   # Verificar se PQC está habilitado
   echo $PQC_ENABLED
   
   # Verificar bibliotecas instaladas
   bun list | grep node-forge
   ```

4. **Performance lenta**
   ```bash
   # Usar modo híbrido
   export PQC_HYBRID_MODE=true
   
   # Usar algoritmos mais rápidos
   export PQC_ALGORITHM=kyber768
   ```
