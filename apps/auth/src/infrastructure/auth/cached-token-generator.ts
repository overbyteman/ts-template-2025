import { TokenGenerator } from '../../domain/interfaces/token-generator.interface';
import { JwtTokenGenerator } from './jwt-token-generator';
import { UserCacheService } from '../cache/user-cache';

export class CachedTokenGenerator implements TokenGenerator {
  private tokenGenerator: JwtTokenGenerator;
  private cache: UserCacheService;

  constructor(tokenGenerator: JwtTokenGenerator, cache: UserCacheService) {
    this.tokenGenerator = tokenGenerator;
    this.cache = cache;
  }

  generateAccessToken(userId: string, email: string, role: string): string {
    return this.tokenGenerator.generateAccessToken(userId, email, role);
  }

  generateRefreshToken(): string {
    return this.tokenGenerator.generateRefreshToken();
  }

  async verifyAccessToken(token: string): Promise<{ userId: string; email: string; role: string } | null> {
    // Try cache first
    const cached = await this.cache.getTokenData(token);
    if (cached) {
      return cached;
    }

    // Verify token
    const tokenData = this.tokenGenerator.verifyAccessToken(token);
    if (tokenData) {
      // Cache the token data for 5 minutes
      await this.cache.setTokenData(token, tokenData, 5 * 60);
    }
    
    return tokenData;
  }

  async verifyRefreshToken(token: string): Promise<{ userId: string; timestamp: number } | null> {
    // Try cache first
    const cached = await this.cache.getTokenData(`refresh:${token}`);
    if (cached) {
      return cached;
    }

    // Verify token
    const tokenData = this.tokenGenerator.verifyRefreshToken(token);
    if (tokenData) {
      // Cache the refresh token data for 1 hour
      await this.cache.setTokenData(`refresh:${token}`, tokenData, 60 * 60);
    }
    
    return tokenData;
  }

  async revokeToken(token: string): Promise<void> {
    // Invalidate from cache
    await this.cache.invalidateToken(token);
    await this.cache.invalidateToken(`refresh:${token}`);
    
    // Note: JWT tokens can't be revoked server-side without a blacklist
    // In a production system, you'd maintain a token blacklist
  }
}
