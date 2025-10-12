import { TokenGenerator, PQCJWTPayload, PQCJWTResult } from '../../../libs/domain/src/interfaces/token-generator.interface';
import { PQCJWTService } from './pqc-jwt.service';
import { logger } from '../logging/enhanced-logger';

export class PQCTokenGenerator implements TokenGenerator {
  private pqcJWTService: PQCJWTService;

  constructor() {
    logger.info('🔐 PQCTokenGenerator constructor called');
    this.pqcJWTService = PQCJWTService.getInstance();
    logger.info('🔐 PQCTokenGenerator initialized with PQCJWTService');
  }

  async generateAccessToken(
    userId: string, 
    email: string, 
    role: string, 
    claims: Record<string, any> = {}
  ): Promise<PQCJWTResult> {
    const payload: Partial<PQCJWTPayload> = {
      sub: userId,
      claims: {
        email,
        role,
        ...claims,
      },
    };

    return await this.pqcJWTService.sign(payload, 'access');
  }

  async generateRefreshToken(userId: string): Promise<PQCJWTResult> {
    const payload: Partial<PQCJWTPayload> = {
      sub: userId,
      claims: {
        type: 'refresh',
      },
    };

    return await this.pqcJWTService.sign(payload, 'refresh');
  }

  async verifyAccessToken(token: string): Promise<{ valid: boolean; payload?: PQCJWTPayload; error?: string }> {
    const result = await this.pqcJWTService.verify(token);
    
    if (result.valid && result.payload?.type !== 'access') {
      return { valid: false, error: 'Invalid token type' };
    }

    return result;
  }

  async verifyRefreshToken(token: string): Promise<{ valid: boolean; payload?: PQCJWTPayload; error?: string }> {
    const result = await this.pqcJWTService.verify(token);
    
    if (result.valid && result.payload?.type !== 'refresh') {
      return { valid: false, error: 'Invalid token type' };
    }

    return result;
  }

  getAlgorithmInfo(algorithm: string): { name: string; security: string; description: string; pqcResistant: boolean } {
    return this.pqcJWTService.getAlgorithmInfo(algorithm);
  }
}
