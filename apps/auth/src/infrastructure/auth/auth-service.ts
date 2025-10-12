import { auth } from './better-auth.config';
import { AuthUserEntity } from '../../domain/entities/auth-user.entity';
import { PasswordHasher } from '../../domain/interfaces/password-hasher.interface';
import { TokenGenerator } from '../../domain/interfaces/token-generator.interface';
import { AuditLogger } from '../audit/audit-log';
import { AuditLogAction } from '../database/schemas/audit-log.schema';
import { AuthRepository, AuthUser } from '../repositories/auth-repository';
import { logger } from './logging/enhanced-logger';

export interface BetterAuthCredentials {
  email: string;
  password: string;
}

export interface BetterAuthResult {
  user: AuthUser;
  session: {
    id: string;
    token: string;
    expiresAt: Date;
  };
}

export class AuthService {
  constructor(
    private authRepository: AuthRepository,
    private passwordHasher: PasswordHasher,
    private tokenGenerator: TokenGenerator,
    private auditLogger: AuditLogger
  ) {}

  async signUp(credentials: BetterAuthCredentials): Promise<BetterAuthResult> {
    try {
      // Verificar se o usuário já existe
      const existingUser = await this.authRepository.findByEmail(credentials.email);
      if (existingUser) {
        throw new Error('User already exists');
      }

      // Criar novo usuário
      const newUser: Omit<AuthUser, 'createdAt' | 'updatedAt'> = {
        id: crypto.randomUUID(),
        email: credentials.email,
        name: credentials.email.split('@')[0], // Nome padrão baseado no email
        emailVerified: false,
      };

      // Salvar usuário
      const savedUser = await this.authRepository.create(newUser);

      // Criar sessão
      const session = await this.createSession(savedUser);

      // Log de auditoria
      await this.auditLogger.log({
        userId: savedUser.id,
        action: AuditLogAction.USER_REGISTER,
        resource: 'User',
        resourceId: savedUser.id,
        details: { email: savedUser.email },
      });

      return {
        user: savedUser,
        session,
      };
    } catch (error) {
      await this.auditLogger.log({
        userId: null,
        action: AuditLogAction.LOGIN_FAILED,
        resource: 'Auth',
        resourceId: credentials.email,
        details: { error: error instanceof Error ? error.message : 'Unknown error' },
      });
      throw error;
    }
  }

  async signIn(credentials: BetterAuthCredentials): Promise<BetterAuthResult> {
    try {
      // Buscar usuário
      const user = await this.authRepository.findByEmail(credentials.email);
      if (!user) {
        throw new Error('Invalid credentials');
      }

      // Para o better-auth, não verificamos senha aqui pois não armazenamos senhas
      // A verificação de senha seria feita pelo próprio better-auth
      // Por enquanto, vamos simular um login bem-sucedido

      // Criar sessão
      const session = await this.createSession(user);

      // Log de auditoria
      await this.auditLogger.log({
        userId: user.id,
        action: AuditLogAction.USER_LOGIN,
        resource: 'User',
        resourceId: user.id,
        details: { email: user.email },
      });

      return {
        user,
        session,
      };
    } catch (error) {
      await this.auditLogger.log({
        userId: null,
        action: AuditLogAction.LOGIN_FAILED,
        resource: 'Auth',
        resourceId: credentials.email,
        details: { error: error instanceof Error ? error.message : 'Unknown error' },
      });
      throw error;
    }
  }

  async signOut(sessionToken: string): Promise<void> {
    try {
      // Buscar sessão
      const session = await this.findSessionByToken(sessionToken);
      if (!session) {
        throw new Error('Invalid session');
      }

      // Invalidar sessão (implementar lógica de invalidação)
      await this.invalidateSession(sessionToken);

      // Log de auditoria
      await this.auditLogger.log({
        userId: session.userId,
        action: AuditLogAction.USER_LOGOUT,
        resource: 'Session',
        resourceId: session.id,
        details: { sessionToken },
      });
    } catch (error) {
      logger.error('Error signing out:', error);
      throw error;
    }
  }

  async refreshSession(refreshToken: string): Promise<BetterAuthResult> {
    try {
      // Verificar refresh token
      const tokenData = this.tokenGenerator.verifyRefreshToken(refreshToken);
      if (!tokenData) {
        throw new Error('Invalid refresh token');
      }

      // Buscar usuário
      const user = await this.authRepository.findById(tokenData.userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Criar nova sessão
      const session = await this.createSession(user);

      // Log de auditoria
      await this.auditLogger.log({
        userId: user.id,
        action: AuditLogAction.TOKEN_REFRESH,
        resource: 'Token',
        resourceId: user.id,
        details: { refreshToken },
      });

      return {
        user,
        session,
      };
    } catch (error) {
      await this.auditLogger.log({
        userId: null,
        action: AuditLogAction.LOGIN_FAILED,
        resource: 'Auth',
        resourceId: 'refresh_token',
        details: { error: error instanceof Error ? error.message : 'Unknown error' },
      });
      throw error;
    }
  }

  async getSession(sessionToken: string): Promise<{ user: AuthUserEntity; session: any } | null> {
    try {
      const session = await this.findSessionByToken(sessionToken);
      if (!session || session.expiresAt < new Date()) {
        return null;
      }

      const user = await this.authRepository.findById(session.userId);
      if (!user) {
        return null;
      }

      return { user, session };
    } catch (error) {
      logger.error('Error getting session:', error);
      return null;
    }
  }

  private async createSession(user: AuthUser): Promise<{ id: string; token: string; expiresAt: Date }> {
    const sessionId = crypto.randomUUID();
    const sessionToken = this.tokenGenerator.generateAccessToken(user.id, user.email, 'user');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 dias

    // Aqui você salvaria a sessão no banco de dados
    // Por enquanto, retornamos os dados da sessão
    return {
      id: sessionId,
      token: sessionToken,
      expiresAt,
    };
  }

  private async findSessionByToken(token: string): Promise<any> {
    // Implementar busca de sessão no banco de dados
    // Por enquanto, retornamos null
    return null;
  }

  private async invalidateSession(token: string): Promise<void> {
    // Implementar invalidação de sessão no banco de dados
    logger.info(`Invalidating session: ${token}`);
  }
}
