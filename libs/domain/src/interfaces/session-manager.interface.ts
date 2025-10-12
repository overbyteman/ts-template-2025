import { SessionEntity } from '../entities/session.entity';

// Interface para gerenciamento de sessões (Better Auth)
export interface SessionManager {
  // Comportamento: criar nova sessão
  createSession(sessionData: {
    userId: string;
    token: string;
    expiresAt: Date;
    deviceInfo: {
      userAgent: string;
      ipAddress: string;
      deviceId?: string;
      deviceType?: 'mobile' | 'desktop' | 'tablet';
      os?: string;
      browser?: string;
    };
    metadata?: Record<string, any>;
  }): Promise<SessionEntity>;
  
  // Comportamento: validar sessão
  validateSession(sessionId: string): Promise<{
    valid: boolean;
    session?: SessionEntity;
    error?: string;
  }>;
  
  // Comportamento: validar sessão por token
  validateSessionByToken(token: string): Promise<{
    valid: boolean;
    session?: SessionEntity;
    error?: string;
  }>;
  
  // Comportamento: atualizar atividade da sessão
  updateSessionActivity(sessionId: string): Promise<SessionEntity>;
  
  // Comportamento: revogar sessão
  revokeSession(sessionId: string): Promise<void>;
  
  // Comportamento: revogar todas as sessões do usuário
  revokeAllUserSessions(userId: string): Promise<void>;
  
  // Comportamento: revogar sessões expiradas
  revokeExpiredSessions(): Promise<number>; // Retorna número de sessões revogadas
  
  // Comportamento: obter sessões ativas do usuário
  getUserActiveSessions(userId: string): Promise<SessionEntity[]>;
  
  // Comportamento: obter sessão por ID
  getSessionById(sessionId: string): Promise<SessionEntity | null>;
  
  // Comportamento: obter sessão por token
  getSessionByToken(token: string): Promise<SessionEntity | null>;
  
  // Comportamento: estender expiração da sessão
  extendSession(sessionId: string, newExpiresAt: Date): Promise<SessionEntity>;
  
  // Comportamento: limpar sessões inativas
  cleanupInactiveSessions(maxInactivityMinutes: number): Promise<number>;
  
  // Comportamento: obter estatísticas de sessões
  getSessionStats(): Promise<{
    totalSessions: number;
    activeSessions: number;
    expiredSessions: number;
    averageSessionDuration: number;
  }>;
}
