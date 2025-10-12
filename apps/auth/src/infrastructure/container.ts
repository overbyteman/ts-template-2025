import { PQCPasswordService } from '@shared/security/pqc-password.service';
import { PQCJWTService } from '@shared/security/pqc-jwt.service';
import { UserRepository } from '../models/repositories/user.repository';
import { PasswordHasher } from '@domain/interfaces/password-hasher.interface';
import { TokenGenerator } from '@domain/interfaces/token-generator.interface';
import { AuthRepository } from '@domain/interfaces/repository.interface';
import { MemoryCacheService, CacheService } from '@shared/cache/memory-cache';
import { UserCacheService, MemoryUserCacheService } from '@shared/cache/user-cache';
import { loggerFactory } from '../../../../libs/observability/src/logging/logger-factory';
import { EmailValidatorImpl, EmailValidator } from '@shared/validation/email-validator';
// Event bus and audit removed - not needed for simplified auth service

export class Container {
  private static instance: Container;
  private _passwordHasher: PasswordHasher | null = null;
  private _tokenGenerator: TokenGenerator | null = null;
  private _authRepository: AuthRepository | null = null;
  private _cacheService: CacheService | null = null;
  private _userCacheService: UserCacheService | null = null;
  private _logger: any | null = null;
  private _emailValidator: EmailValidator | null = null;

  private constructor() {}

  static getInstance(): Container {
    if (!Container.instance) {
      Container.instance = new Container();
    }
    return Container.instance;
  }

  get passwordHasher(): PasswordHasher {
    // Force recreation to ensure fresh environment variables
    this._passwordHasher = PQCPasswordService.getInstance();
    return this._passwordHasher;
  }

  get tokenGenerator(): TokenGenerator {
    if (!this._tokenGenerator) {
      console.log('🔐 Creating PQCJWTService instance...');
      this._tokenGenerator = PQCJWTService.getInstance();
      console.log('🔐 PQCJWTService instance created:', !!this._tokenGenerator);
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

  get logger(): any {
    if (!this._logger) {
      this._logger = loggerFactory.createLogger();
    }
    return this._logger;
  }

  get emailValidator(): EmailValidator {
    if (!this._emailValidator) {
      this._emailValidator = new EmailValidatorImpl();
    }
    return this._emailValidator;
  }

  // Event bus and audit logger removed - not needed for simplified auth service
}

export const container = Container.getInstance();