import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "../database/connection";
import { authConfig } from "../config/auth.config";
import { logger } from './logging/enhanced-logger';

// Configuração do better-auth
export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "postgresql",
  }),
  secret: authConfig.secret,
  baseURL: process.env.BASE_URL || "http://localhost:3333",
  
  // Configurações de sessão
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 dias
    updateAge: 60 * 60 * 24, // 1 dia
  },
  
  // Configurações de JWT
  jwt: {
    expiresIn: authConfig.accessTokenExpiresIn,
  },
  
  // Configurações de refresh token
  refreshToken: {
    expiresIn: authConfig.refreshTokenExpiresIn,
  },
  
  // Configurações de email
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false, // Para desenvolvimento
    sendResetPassword: async ({ user, url }) => {
      // Implementar envio de email de reset
      logger.info(`📧 Password reset email for ${user.email}: ${url}`);
    },
    sendVerificationEmail: async ({ user, url }) => {
      // Implementar envio de email de verificação
      logger.info(`📧 Verification email for ${user.email}: ${url}`);
    },
  },
  
  // Configurações de OAuth (opcional)
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      enabled: false, // Desabilitado por padrão
    },
    github: {
      clientId: process.env.GITHUB_CLIENT_ID || "",
      clientSecret: process.env.GITHUB_CLIENT_SECRET || "",
      enabled: false, // Desabilitado por padrão
    },
  },
  
  // Configurações de rate limiting
  rateLimit: {
    window: 60, // 1 minuto
    max: 10, // 10 tentativas por minuto
  },
  
  // Configurações de segurança
  advanced: {
    generateId: () => crypto.randomUUID(),
    crossSubDomainCookies: {
      enabled: false,
    },
    useSecureCookies: process.env.NODE_ENV === "production",
  },
  
  // Configurações de plugins
  plugins: [],
  
  // Configurações de logging
  logger: {
    level: process.env.NODE_ENV === "development" ? "debug" : "info",
  },
});

// Tipos do better-auth
export type Session = typeof auth.$Infer.Session;
export type User = typeof auth.$Infer.User;
export type Account = typeof auth.$Infer.Account;
