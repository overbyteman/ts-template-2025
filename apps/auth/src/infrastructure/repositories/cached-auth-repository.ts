import { AuthRepository } from '../../domain/interfaces/auth-repository.interface';
import { AuthUserEntity } from '../../domain/entities/auth-user.entity';
import { DrizzleAuthRepository } from './drizzle-auth-repository';
import { UserCacheService } from '../cache/user-cache';

export class CachedAuthRepository implements AuthRepository {
  private repository: DrizzleAuthRepository;
  private cache: UserCacheService;

  constructor(repository: DrizzleAuthRepository, cache: UserCacheService) {
    this.repository = repository;
    this.cache = cache;
  }

  async findById(id: string): Promise<AuthUserEntity | null> {
    // Try cache first
    const cached = await this.cache.getUser(id);
    if (cached) {
      return cached;
    }

    // Fallback to database
    const user = await this.repository.findById(id);
    if (user) {
      await this.cache.setUser(user);
    }
    return user;
  }

  async findByEmail(email: string): Promise<AuthUserEntity | null> {
    // Try cache first
    const cached = await this.cache.getUser(email);
    if (cached) {
      return cached;
    }

    // Fallback to database
    const user = await this.repository.findByEmail(email);
    if (user) {
      await this.cache.setUser(user);
    }
    return user;
  }

  async save(user: AuthUserEntity): Promise<AuthUserEntity> {
    // Save to database
    const savedUser = await this.repository.save(user);
    
    // Update cache
    await this.cache.setUser(savedUser);
    
    return savedUser;
  }

  async delete(id: string): Promise<void> {
    // Delete from database
    await this.repository.delete(id);
    
    // Invalidate cache
    await this.cache.invalidateUser(id);
  }

  async exists(id: string): Promise<boolean> {
    // Try cache first
    const cached = await this.cache.getUser(id);
    if (cached) {
      return true;
    }

    // Fallback to database
    return await this.repository.exists(id);
  }

  async existsByEmail(email: string): Promise<boolean> {
    // Try cache first
    const cached = await this.cache.getUser(email);
    if (cached) {
      return true;
    }

    // Fallback to database
    return await this.repository.existsByEmail(email);
  }

  async findMany(limit: number, offset: number): Promise<AuthUserEntity[]> {
    // For list operations, we don't cache to avoid complexity
    return await this.repository.findMany(limit, offset);
  }

  async count(): Promise<number> {
    // Count operations are not cached
    return await this.repository.count();
  }
}
