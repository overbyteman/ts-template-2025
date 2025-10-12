import { PQCPasswordHasher } from './security/pqc-password-hasher';
import { PQCTokenGenerator } from './security/pqc-token-generator';
import { UserRepository } from './repositories/user.repository';
import { PasswordHasher } from '../../../libs/domain/src/interfaces/password-hasher.interface';
import { TokenGenerator } from '../../../libs/domain/src/interfaces/token-generator.interface';
import { AuthRepository } from '../../domain/interfaces/auth-repository.interface';
import { MemoryCacheService, CacheService } from './cache/memory-cache';
import { UserCacheService, MemoryUserCacheService } from './cache/user-cache';
import { ConsoleLogger, Logger } from './logging/logger';
import { PinoLogger } from './logging/pino-logger';
import { EmailValidatorImpl, EmailValidator } from './validation/email-validator';
import { InMemoryEventBus, EventBus } from './events/event-bus';
import { ConsoleNotificationService, EmailNotificationService, NotificationService } from './notifications/notification-service';
import { ConsoleAuditLogger, DatabaseAuditLogger, AuditLogger } from './audit/audit-log';

export class Container {
  private static instance: Container;
  private _passwordHasher: PasswordHasher | null = null;
  private _tokenGenerator: TokenGenerator | null = null;
  private _authRepository: AuthRepository | null = null;
  private _cacheService: CacheService | null = null;
  private _userCacheService: UserCacheService | null = null;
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
      this._passwordHasher = new PQCPasswordHasher();
    }
    return this._passwordHasher;
  }

  get tokenGenerator(): TokenGenerator {
    if (!this._tokenGenerator) {
      this._tokenGenerator = new PQCTokenGenerator();
    }
    return this._tokenGenerator;
  }

  get authRepository(): AuthRepository {
    if (!this._authRepository) {
      this._authRepository = new UserRepository();
    }
    return this._authRepository;
  }

  get cacheService(): CacheService {
    if (!this._cacheService) {
      this._cacheService = new MemoryCacheService();
    }
    return this._cacheService;
  }

  get userCacheService(): UserCacheService {
    if (!this._userCacheService) {
      this._userCacheService = new MemoryUserCacheService(this.cacheService);
    }
    return this._userCacheService;
  }

  get logger(): Logger {
    if (!this._logger) {
      // Use PinoLogger for production, ConsoleLogger for development
      const isDevelopment = process.env.NODE_ENV === 'development';
      this._logger = isDevelopment 
        ? new ConsoleLogger() 
        : new PinoLogger();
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
      // Use EmailNotificationService for production, ConsoleNotificationService for development
      const isDevelopment = process.env.NODE_ENV === 'development';
      this._notificationService = isDevelopment 
        ? new ConsoleNotificationService() 
        : new EmailNotificationService();
    }
    return this._notificationService;
  }

  get auditLogger(): AuditLogger {
    if (!this._auditLogger) {
      // Always use DatabaseAuditLogger for now
      this._auditLogger = new DatabaseAuditLogger();
    }
    return this._auditLogger;
  }
}

export const container = Container.getInstance();