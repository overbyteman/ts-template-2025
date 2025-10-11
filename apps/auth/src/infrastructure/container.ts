import { BcryptPasswordHasher } from './services/bcrypt-password-hasher';
import { JwtTokenGenerator } from './services/jwt-token-generator';
import { DrizzleAuthRepository } from './repositories/drizzle-auth-repository';
import { AuthService } from '../domain/services/auth.service';
import { AuthHandler } from '../application/handlers/auth.handler';
import { PasswordHasher } from '../domain/interfaces/password-hasher.interface';
import { TokenGenerator } from '../domain/interfaces/token-generator.interface';
import { AuthRepository } from '../domain/interfaces/auth-repository.interface';
import { authConfig } from './config/auth.config';
import { MemoryCacheService, CacheService } from './cache/memory-cache';
import { ConsoleLogger, Logger } from './logging/logger';
import { EmailValidatorImpl, EmailValidator } from './validation/email-validator';
import { InMemoryEventBus, EventBus } from './events/event-bus';
import { ConsoleNotificationService, NotificationService } from './notifications/notification-service';
import { ConsoleAuditLogger, AuditLogger } from './audit/audit-log';

export class Container {
  private static instance: Container;
  private _passwordHasher: PasswordHasher | null = null;
  private _tokenGenerator: TokenGenerator | null = null;
  private _authRepository: AuthRepository | null = null;
  private _authService: AuthService | null = null;
  private _authHandler: AuthHandler | null = null;
  private _cacheService: CacheService | null = null;
  private _logger: Logger | null = null;
  private _emailValidator: EmailValidator | null = null;
  private _eventBus: EventBus | null = null;
  private _notificationService: NotificationService | null = null;
  private _auditLogger: AuditLogger | null = null;

  private constructor() {}

  static getInstance(): Container {
    if (!Container.instance) {
      Container.instance = new Container();
    }
    return Container.instance;
  }

  get passwordHasher(): PasswordHasher {
    if (!this._passwordHasher) {
      this._passwordHasher = new BcryptPasswordHasher(authConfig.bcryptRounds);
    }
    return this._passwordHasher;
  }

  get tokenGenerator(): TokenGenerator {
    if (!this._tokenGenerator) {
      this._tokenGenerator = new JwtTokenGenerator(
        authConfig.secret,
        authConfig.accessTokenExpiresIn,
        authConfig.refreshTokenExpiresIn
      );
    }
    return this._tokenGenerator;
  }

  get authRepository(): AuthRepository {
    if (!this._authRepository) {
      this._authRepository = new DrizzleAuthRepository();
    }
    return this._authRepository;
  }

  get authService(): AuthService {
    if (!this._authService) {
      this._authService = new AuthService(
        this.authRepository,
        this.passwordHasher,
        this.tokenGenerator,
        this.eventBus,
        this.notificationService,
        this.auditLogger
      );
    }
    return this._authService;
  }

  get authHandler(): AuthHandler {
    if (!this._authHandler) {
      this._authHandler = new AuthHandler(
        this.authService,
        this.authRepository,
        this.tokenGenerator
      );
    }
    return this._authHandler;
  }

  get cacheService(): CacheService {
    if (!this._cacheService) {
      this._cacheService = new MemoryCacheService();
    }
    return this._cacheService;
  }

  get logger(): Logger {
    if (!this._logger) {
      this._logger = new ConsoleLogger();
    }
    return this._logger;
  }

  get emailValidator(): EmailValidator {
    if (!this._emailValidator) {
      this._emailValidator = new EmailValidatorImpl();
    }
    return this._emailValidator;
  }

  get eventBus(): EventBus {
    if (!this._eventBus) {
      this._eventBus = new InMemoryEventBus();
    }
    return this._eventBus;
  }

  get notificationService(): NotificationService {
    if (!this._notificationService) {
      this._notificationService = new ConsoleNotificationService();
    }
    return this._notificationService;
  }

  get auditLogger(): AuditLogger {
    if (!this._auditLogger) {
      this._auditLogger = new ConsoleAuditLogger();
    }
    return this._auditLogger;
  }
}

export const container = Container.getInstance();
