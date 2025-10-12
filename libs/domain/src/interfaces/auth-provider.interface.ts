// Interface para provedores de autenticação
export interface AuthProvider {
  name: string;
  type: 'oauth' | 'saml' | 'ldap' | 'local';
  enabled: boolean;
  config: Record<string, any>;
}

export interface AuthSession {
  id: string;
  userId: string;
  token: string;
  expiresAt: Date;
  deviceInfo?: {
    userAgent: string;
    ipAddress: string;
    deviceId?: string;
  };
  createdAt: Date;
}

export interface AuthProviderManager {
  // Comportamento: registrar provedor
  registerProvider(provider: AuthProvider): Promise<void>;
  
  // Comportamento: autenticar usuário
  authenticate(
    provider: string,
    credentials: Record<string, any>
  ): Promise<{
    success: boolean;
    user?: any;
    session?: AuthSession;
    error?: string;
  }>;
  
  // Comportamento: criar sessão
  createSession(
    userId: string,
    deviceInfo?: AuthSession['deviceInfo']
  ): Promise<AuthSession>;
  
  // Comportamento: validar sessão
  validateSession(sessionId: string): Promise<{
    valid: boolean;
    session?: AuthSession;
    error?: string;
  }>;
  
  // Comportamento: revogar sessão
  revokeSession(sessionId: string): Promise<void>;
  
  // Comportamento: revogar todas as sessões do usuário
  revokeAllUserSessions(userId: string): Promise<void>;
}
