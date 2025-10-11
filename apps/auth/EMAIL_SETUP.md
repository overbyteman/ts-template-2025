# 📧 Configuração de Email - Provedores Gratuitos

Este documento explica como configurar o serviço de email usando apenas provedores **sempre gratuitos**.

## 🆓 Provedores Suportados (100% Gratuitos)

### 1. **Gmail SMTP** (Recomendado)
- ✅ **Sempre gratuito**
- ✅ **100 emails/dia** (suficiente para desenvolvimento)
- ✅ **Fácil configuração**

#### Como configurar:
1. Ative a **verificação em 2 etapas** na sua conta Google
2. Gere uma **Senha de App**:
   - Acesse: https://myaccount.google.com/apppasswords
   - Selecione "Mail" e "Outro (nome personalizado)"
   - Digite "Auth Service" como nome
   - Copie a senha gerada (16 caracteres)

3. Configure no `.env`:
```env
EMAIL_PROVIDER=smtp
EMAIL_FROM=seu-email@gmail.com
EMAIL_FROM_NAME=Auth Service
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=seu-email@gmail.com
SMTP_PASS=sua-senha-de-app-de-16-caracteres
```

### 2. **Outlook SMTP** (Alternativa)
- ✅ **Sempre gratuito**
- ✅ **300 emails/dia**
- ✅ **Boa alternativa ao Gmail**

#### Como configurar:
1. Ative a **verificação em 2 etapas** na sua conta Microsoft
2. Gere uma **Senha de App**:
   - Acesse: https://account.microsoft.com/security
   - Vá em "Opções de segurança avançadas"
   - Clique em "Criar uma nova senha de aplicativo"
   - Copie a senha gerada

3. Configure no `.env`:
```env
EMAIL_PROVIDER=smtp
EMAIL_FROM=seu-email@outlook.com
EMAIL_FROM_NAME=Auth Service
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=seu-email@outlook.com
SMTP_PASS=sua-senha-de-app
```

### 3. **Yahoo SMTP** (Alternativa)
- ✅ **Sempre gratuito**
- ✅ **500 emails/dia**
- ✅ **Boa para testes**

#### Como configurar:
1. Ative a **verificação em 2 etapas** na sua conta Yahoo
2. Gere uma **Senha de App**:
   - Acesse: https://login.yahoo.com/account/security
   - Vá em "Gerar senha de aplicativo"
   - Copie a senha gerada

3. Configure no `.env`:
```env
EMAIL_PROVIDER=smtp
EMAIL_FROM=seu-email@yahoo.com
EMAIL_FROM_NAME=Auth Service
SMTP_HOST=smtp.mail.yahoo.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=seu-email@yahoo.com
SMTP_PASS=sua-senha-de-app
```

## 🧪 Modo de Desenvolvimento

Para desenvolvimento local, você pode usar o modo console (não envia emails reais):

```env
EMAIL_PROVIDER=console
```

Os emails serão exibidos no console do servidor.

## 🚀 Como Testar

1. **Configure um provedor** no `.env`
2. **Reinicie o servidor**:
   ```bash
   nx run auth:dev
   ```
3. **Teste o health check**:
   ```bash
   curl http://localhost:3001/health/email
   ```
4. **Teste o serviço de email**:
   ```bash
   bun run test:email
   ```

## 📊 Limites dos Provedores Gratuitos

| Provedor | Emails/Dia | Emails/Mês | Limitações |
|----------|------------|------------|------------|
| Gmail | 100 | 3.000 | Rate limit por hora |
| Outlook | 300 | 9.000 | Rate limit por hora |
| Yahoo | 500 | 15.000 | Rate limit por hora |

## ⚠️ Importante

- **Nunca use sua senha normal** - sempre use Senhas de App
- **Mantenha as senhas seguras** - não commite no Git
- **Para produção**, considere usar um provedor dedicado
- **Rate limits** podem ser atingidos com uso intenso

## 🔧 Troubleshooting

### Erro: "Authentication failed"
- Verifique se a **verificação em 2 etapas** está ativada
- Confirme se está usando a **Senha de App** (não a senha normal)
- Verifique se o email está correto

### Erro: "Connection timeout"
- Verifique se a **porta 587** não está bloqueada
- Teste com outro provedor (Outlook/Yahoo)
- Verifique sua conexão de internet

### Erro: "Rate limit exceeded"
- Aguarde 1 hora antes de tentar novamente
- Considere usar outro provedor
- Reduza a frequência de envio

## 📝 Exemplo de Uso

```typescript
// O serviço é usado automaticamente pelo sistema
// Mas você pode testar manualmente:

const emailService = new EmailNotificationService();

// Email básico
await emailService.sendEmail(
  'user@example.com',
  'Bem-vindo!',
  '<h1>Bem-vindo ao nosso serviço!</h1>'
);

// Email com template
await emailService.sendWelcomeEmail(
  'newuser@example.com',
  'João Silva',
  'https://example.com/verify?token=abc123'
);
```

## 🎯 Próximos Passos

1. **Configure um provedor** seguindo as instruções acima
2. **Teste o sistema** com emails reais
3. **Monitore os logs** para verificar se está funcionando
4. **Configure alertas** para rate limits

---

**✅ Todos os provedores listados são 100% gratuitos e sempre disponíveis!**
