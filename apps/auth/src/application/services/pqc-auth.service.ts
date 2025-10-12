import { AuthUserEntity } from '../../domain/entities/auth-user.entity';
import { AuthRepository, PasswordHasher, TokenGenerator } from '../../../libs/domain/src/interfaces';
import { PasswordHashResult } from '../../../libs/domain/src/interfaces/password-hasher.interface';
import { PQCJWTResult } from '../../../libs/domain/src/interfaces/token-generator.interface';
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

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  accessToken: PQCJWTResult;
  refreshToken: PQCJWTResult;
}

export class PQCAuthService {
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

    const passwordHashResult = await this.passwordHasher.hash(request.password);
    
    const user = AuthUserEntity.create({
      email: request.email,
      name: request.name,
      role: request.role || 'user',
      passwordHash: passwordHashResult,
      isEmailVerified: false,
      lastLoginAt: undefined
    });

    const savedUser = await this.authRepository.save(user);
    
    // Publish event
    if (this.eventBus) {
      await this.eventBus.publish(new UserRegisteredEvent(savedUser));
    }

    // Send welcome notification
    if (this.notificationService) {
      await this.notificationService.sendEmail(
        savedUser.email,
        'Welcome!',
        `Hello ${savedUser.name}, your account has been created successfully!`
      );
    }

    // Audit log
    if (this.auditLogger) {
      await this.auditLogger.log({
        user_id: savedUser.id,
        action: 'USER_REGISTERED',
        resource: 'User',
        resource_id: savedUser.id,
        details: {
          email: savedUser.email,
          role: savedUser.role,
          passwordAlgorithm: passwordHashResult.algorithm,
          pqcResistant: this.passwordHasher.getAlgorithmInfo(passwordHashResult.algorithm).pqcResistant
        },
        ip_address: null,
        user_agent: null
      });
    }

    return savedUser;
  }

  async login(request: LoginRequest): Promise<LoginResponse> {
    const user = await this.authRepository.findByEmail(request.email);
    if (!user) {
      if (this.auditLogger) {
        await this.auditLogger.log({
          user_id: null,
          action: 'LOGIN_FAILED',
          resource: 'Auth',
          resource_id: request.email,
          details: { error: 'User not found' },
          ip_address: null,
          user_agent: null
        });
      }
      throw new Error('Invalid credentials');
    }

    const passwordHashResult = user.passwordHash;
    if (!passwordHashResult) {
      throw new Error('User password data not found');
    }

    const isPasswordValid = await this.passwordHasher.verify(request.password, passwordHashResult);
    if (!isPasswordValid) {
      if (this.auditLogger) {
        await this.auditLogger.log({
          user_id: user.id,
          action: 'LOGIN_FAILED',
          resource: 'Auth',
          resource_id: user.email,
          details: { error: 'Incorrect password' },
          ip_address: null,
          user_agent: null
        });
      }
      throw new Error('Invalid credentials');
    }

    const accessToken = await this.tokenGenerator.generateAccessToken(
      user.id,
      user.email,
      user.role
    );

    const refreshToken = await this.tokenGenerator.generateRefreshToken(user.id);

    // Update last login
    console.log('🔍 Before updating lastLoginAt - user ID:', user.id);
    user.lastLoginAt = new Date();
    console.log('🔍 After updating lastLoginAt - user ID:', user.id);
    await this.authRepository.save(user);

    // Publish event
    if (this.eventBus) {
      await this.eventBus.publish(new UserLoggedInEvent(user));
    }

    // Audit log
    console.log('🔍 About to call audit logger:', { hasAuditLogger: !!this.auditLogger });
    if (this.auditLogger) {
      console.log('🔍 Calling audit logger for USER_LOGIN');
      await this.auditLogger.log({
        user_id: user.id,
        action: 'USER_LOGIN',
        resource: 'Auth',
        resource_id: user.id,
        details: {
          email: user.email,
          accessTokenAlgorithm: accessToken.algorithm,
          refreshTokenAlgorithm: refreshToken.algorithm,
          pqcResistant: this.tokenGenerator.getAlgorithmInfo(accessToken.algorithm).pqcResistant
        },
        ip_address: null,
        user_agent: null
      });
    } else {
      console.log('❌ No audit logger available');
    }

    return { user, accessToken, refreshToken };
  }

  async refreshToken(request: RefreshTokenRequest): Promise<RefreshTokenResponse> {
    // For now, we'll skip refresh token validation and just generate new tokens
    // TODO: Implement proper refresh token management
    const user = await this.authRepository.findById(request.refreshToken);
    if (!user) {
      throw new Error('User not found');
    }

    const newAccessToken = await this.tokenGenerator.generateAccessToken(
      user.id,
      user.email,
      user.role
    );
    const newRefreshToken = await this.tokenGenerator.generateRefreshToken(user.id);

    // Audit log
    if (this.auditLogger) {
      await this.auditLogger.log({
        user_id: user.id,
        action: 'TOKEN_REFRESHED',
        resource: 'Auth',
        resource_id: user.id,
        details: {
          newAccessTokenAlgorithm: newAccessToken.algorithm,
          newRefreshTokenAlgorithm: newRefreshToken.algorithm,
          pqcResistant: this.tokenGenerator.getAlgorithmInfo(newAccessToken.algorithm).pqcResistant
        },
        ip_address: null,
        user_agent: null
      });
    }

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  }

  async logout(refreshToken: string): Promise<void> {
    // For now, we'll just log the logout
    // TODO: Implement proper refresh token revocation
    if (this.auditLogger) {
      await this.auditLogger.log({
        user_id: refreshToken,
        action: 'USER_LOGOUT',
        resource: 'Auth',
        resource_id: refreshToken,
        details: { refreshToken },
        ip_address: null,
        user_agent: null
      });
    }
  }

  async verifyAccessToken(token: string): Promise<{ valid: boolean; user?: AuthUserEntity; error?: string }> {
    const { valid, payload, error } = await this.tokenGenerator.verifyAccessToken(token);

    if (!valid || !payload || payload.type !== 'access') {
      return { valid: false, error: error || 'Invalid access token' };
    }

    const user = await this.authRepository.findById(payload.sub);
    if (!user) {
      return { valid: false, error: 'User not found' };
    }

    return { valid: true, user };
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await this.authRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const isCurrentPasswordValid = await this.passwordHasher.verify(currentPassword, user.passwordHash);
    if (!isCurrentPasswordValid) {
      throw new Error('Invalid current password');
    }

    const newPasswordHashResult = await this.passwordHasher.hash(newPassword);
    user.passwordHash = newPasswordHashResult;
    await this.authRepository.save(user);

    if (this.auditLogger) {
      await this.auditLogger.log({
        user_id: user.id,
        action: 'PASSWORD_CHANGED',
        resource: 'User',
        resource_id: user.id,
        details: {
          passwordAlgorithm: newPasswordHashResult.algorithm,
          pqcResistant: this.passwordHasher.getAlgorithmInfo(newPasswordHashResult.algorithm).pqcResistant
        },
        ip_address: null,
        user_agent: null
      });
    }
  }

  async getUserById(userId: string): Promise<AuthUserEntity | null> {
    return this.authRepository.findById(userId);
  }

  async getUserByEmail(email: string): Promise<AuthUserEntity | null> {
    return this.authRepository.findByEmail(email);
  }

  async getAllUsers(): Promise<AuthUserEntity[]> {
    return this.authRepository.findAll();
  }

  async deleteUser(userId: string): Promise<boolean> {
    try {
      await this.authRepository.delete(userId);
      return true;
    } catch (error) {
      return false;
    }
  }
}