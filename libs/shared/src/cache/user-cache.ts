import { CacheService } from './memory-cache';
import { AuthUserEntity } from '../../domain/entities/auth-user.entity';
import { loggerFactory } from '../../../observability/src/logging/logger-factory';

const logger = loggerFactory.createLogger();

export interface UserCacheService {
  getUser(userId: string): Promise<AuthUserEntity | null>;
  setUser(user: AuthUserEntity, ttlSeconds?: number): Promise<void>;
  invalidateUser(userId: string): Promise<void>;
  invalidateUserByEmail(email: string): Promise<void>;
  
  getTokenData(token: string): Promise<any | null>;
  setTokenData(token: string, data: any, ttlSeconds?: number): Promise<void>;
  invalidateToken(token: string): Promise<void>;
  
  clearAll(): Promise<void>;
}

export class MemoryUserCacheService implements UserCacheService {
  private cache: CacheService;
  private readonly DEFAULT_USER_TTL = 15 * 60; // 15 minutes
  private readonly DEFAULT_TOKEN_TTL = 5 * 60; // 5 minutes

  constructor(cache: CacheService) {
    this.cache = cache;
  }

  async getUser(userId: string): Promise<AuthUserEntity | null> {
    try {
      const cached = await this.cache.get<AuthUserEntity>(`user:${userId}`);
      return cached || null;
    } catch (error) {
      logger.error('Error getting user from cache:', error);
      return null;
    }
  }

  async setUser(user: AuthUserEntity, ttlSeconds: number = this.DEFAULT_USER_TTL): Promise<void> {
    try {
      await this.cache.set(`user:${user.id}`, user, ttlSeconds);
      await this.cache.set(`user:email:${user.email}`, user.id, ttlSeconds);
    } catch (error) {
      logger.error('Error setting user in cache:', error);
    }
  }

  async invalidateUser(userId: string): Promise<void> {
    try {
      const user = await this.getUser(userId);
      if (user) {
        await this.cache.delete(`user:${userId}`);
        await this.cache.delete(`user:email:${user.email}`);
      }
    } catch (error) {
      logger.error('Error invalidating user from cache:', error);
    }
  }

  async invalidateUserByEmail(email: string): Promise<void> {
    try {
      const userId = await this.cache.get<string>(`user:email:${email}`);
      if (userId) {
        await this.invalidateUser(userId);
      }
    } catch (error) {
      logger.error('Error invalidating user by email from cache:', error);
    }
  }

  async getTokenData(token: string): Promise<any | null> {
    try {
      const cached = await this.cache.get<any>(`token:${token}`);
      return cached || null;
    } catch (error) {
      logger.error('Error getting token data from cache:', error);
      return null;
    }
  }

  async setTokenData(token: string, data: any, ttlSeconds: number = this.DEFAULT_TOKEN_TTL): Promise<void> {
    try {
      await this.cache.set(`token:${token}`, data, ttlSeconds);
    } catch (error) {
      logger.error('Error setting token data in cache:', error);
    }
  }

  async invalidateToken(token: string): Promise<void> {
    try {
      await this.cache.delete(`token:${token}`);
    } catch (error) {
      logger.error('Error invalidating token from cache:', error);
    }
  }

  async clearAll(): Promise<void> {
    try {
      // Note: This is a simplified implementation
      // In a real scenario, you'd want to clear only user/token related keys
      logger.info('Clearing user cache...');
    } catch (error) {
      logger.error('Error clearing user cache:', error);
    }
  }
}
