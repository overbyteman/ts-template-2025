import { AuthUserEntity } from '../entities/auth-user.entity';
import { AuthRepository, PasswordHasher, TokenGenerator } from '../interfaces';
import { PasswordHashResult } from '../interfaces/password-hasher.interface';
import { PQCJWTResult } from '../interfaces/token-generator.interface';
import { EventBus } from '../../infrastructure/events/event-bus';
import { NotificationService } from '../../infrastructure/notifications/notification-service';
import { AuditLogger } from '../../infrastructure/audit/audit-log';
import { UserRegisteredEvent, UserLoggedInEvent, UserLoggedOutEvent } from '../../infrastructure/events/user-events';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: AuthUserEntity;
  accessToken: PQCJWTResult;
  refreshToken: PQCJWTResult;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  role?: 'admin' | 'user';
}

export class AuthService {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenGenerator: TokenGenerator,
    private readonly eventBus?: EventBus,
    private readonly notificationService?: NotificationService,
    private readonly auditLogger?: AuditLogger
  ) {}

  async register(request: RegisterRequest): Promise<AuthUserEntity> {
    const existingUser = await this.authRepository.findByEmail(request.email);
    if (existingUser) {
      throw new Error('User already exists with this email');
    }

    const passwordHash = await this.passwordHasher.hash(request.password);
    
    const user = AuthUserEntity.create({
      email: request.email,
      name: request.name,
      role: request.role || 'user',
      passwordHash,
      isEmailVerified: false,
      lastLoginAt: undefined
    });

    const savedUser = await this.authRepository.save(user);

    // Publicar evento de usuário registrado
    if (this.eventBus) {
      await this.eventBus.publish(new UserRegisteredEvent(
        savedUser.id,
        savedUser.email,
        savedUser.name,
        savedUser.role
      ));
    }

    // Enviar notificação de boas-vindas
    if (this.notificationService) {
      await this.notificationService.sendEmail(
        savedUser.email,
        'Bem-vindo!',
        `Olá ${savedUser.name}, sua conta foi criada com sucesso!`
      );
    }

    // Log de auditoria
    if (this.auditLogger) {
      await this.auditLogger.log({
        userId: savedUser.id,
        action: 'USER_REGISTERED',
        resource: 'User',
        resourceId: savedUser.id,
        details: { email: savedUser.email, role: savedUser.role }
      });
    }

    return savedUser;
  }

  async login(request: LoginRequest): Promise<LoginResponse> {
    const user = await this.authRepository.findByEmail(request.email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isValidPassword = await this.passwordHasher.verify(request.password, user.passwordHash);
    if (!isValidPassword) {
      throw new Error('Invalid credentials');
    }

    const accessToken = this.tokenGenerator.generateAccessToken(user.id, user.email, user.role);
    const refreshToken = this.tokenGenerator.generateRefreshToken();

    user.addRefreshToken(refreshToken, new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)); // 7 days
    user.lastLoginAt = new Date();

    const updatedUser = await this.authRepository.save(user);

    // Publicar evento de login
    if (this.eventBus) {
      await this.eventBus.publish(new UserLoggedInEvent(
        updatedUser.id,
        updatedUser.email,
        new Date()
      ));
    }

    // Log de auditoria
    if (this.auditLogger) {
      await this.auditLogger.log({
        userId: updatedUser.id,
        action: 'USER_LOGIN',
        resource: 'User',
        resourceId: updatedUser.id,
        details: { email: updatedUser.email, loginAt: new Date() }
      });
    }

    return {
      user: updatedUser,
      accessToken,
      refreshToken
    };
  }

  async refreshToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const user = await this.findUserByRefreshToken(refreshToken);
    if (!user) {
      throw new Error('Invalid refresh token');
    }

    const newAccessToken = this.tokenGenerator.generateAccessToken(user.id, user.email, user.role);
    const newRefreshToken = this.tokenGenerator.generateRefreshToken();

    user.addRefreshToken(newRefreshToken, new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));
    await this.authRepository.save(user);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken
    };
  }

  async logout(userId: string, refreshToken?: string): Promise<void> {
    const user = await this.authRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    if (refreshToken) {
      const token = user.refreshTokens.find(t => t.token === refreshToken);
      if (token) {
        user.revokeRefreshToken(token.id);
      }
    } else {
      user.revokeAllRefreshTokens();
    }

    await this.authRepository.save(user);

    // Publicar evento de logout
    if (this.eventBus) {
      await this.eventBus.publish(new UserLoggedOutEvent(
        userId,
        new Date()
      ));
    }

    // Log de auditoria
    if (this.auditLogger) {
      await this.auditLogger.log({
        userId,
        action: 'USER_LOGOUT',
        resource: 'User',
        resourceId: userId,
        details: { logoutAt: new Date(), refreshTokenRevoked: !!refreshToken }
      });
    }
  }

  private async findUserByRefreshToken(refreshToken: string): Promise<AuthUserEntity | null> {
    const users = await this.authRepository.findAll();
    
    for (const user of users) {
      const validTokens = user.getValidRefreshTokens();
      if (validTokens.some(token => token.token === refreshToken)) {
        return user;
      }
    }

    return null;
  }
}
