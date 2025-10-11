import jwt from 'jsonwebtoken';
import { TokenGenerator } from '../../domain/interfaces/token-generator.interface';

export interface JwtPayload {
  userId: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

export class JwtTokenGenerator implements TokenGenerator {
  private readonly secret: string;
  private readonly accessTokenExpiresIn: string;
  private readonly refreshTokenExpiresIn: string;

  constructor(
    secret: string,
    accessTokenExpiresIn: string = '15m',
    refreshTokenExpiresIn: string = '7d'
  ) {
    this.secret = secret;
    this.accessTokenExpiresIn = accessTokenExpiresIn;
    this.refreshTokenExpiresIn = refreshTokenExpiresIn;
  }

  generateAccessToken(userId: string, email: string, role: string): string {
    try {
      const payload: Omit<JwtPayload, 'iat' | 'exp'> = {
        userId,
        email,
        role
      };

      return jwt.sign(payload, this.secret, {
        expiresIn: this.accessTokenExpiresIn,
        issuer: 'auth-service',
        audience: 'api-service'
      });
    } catch (error) {
      throw new Error(`Failed to generate access token: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  generateRefreshToken(): string {
    try {
      // Refresh token é um token simples sem payload sensível
      const payload = {
        type: 'refresh',
        timestamp: Date.now()
      };

      return jwt.sign(payload, this.secret, {
        expiresIn: this.refreshTokenExpiresIn,
        issuer: 'auth-service',
        audience: 'api-service'
      });
    } catch (error) {
      throw new Error(`Failed to generate refresh token: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  verifyAccessToken(token: string): { userId: string; email: string; role: string } | null {
    try {
      const decoded = jwt.verify(token, this.secret, {
        issuer: 'auth-service',
        audience: 'api-service'
      }) as JwtPayload;

      // Verificar se o token não é um refresh token
      if ('type' in decoded && decoded.type === 'refresh') {
        return null;
      }

      return {
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role
      };
    } catch (error) {
      // Token inválido, expirado ou malformado
      return null;
    }
  }

  verifyRefreshToken(token: string): boolean {
    try {
      const decoded = jwt.verify(token, this.secret, {
        issuer: 'auth-service',
        audience: 'api-service'
      }) as any;

      // Verificar se é um refresh token válido
      return decoded.type === 'refresh';
    } catch (error) {
      return false;
    }
  }

  decodeToken(token: string): JwtPayload | null {
    try {
      return jwt.decode(token) as JwtPayload;
    } catch (error) {
      return null;
    }
  }
}
