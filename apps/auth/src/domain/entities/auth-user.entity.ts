import { UserEntity } from '@domain/entities/user.entity';

export interface AuthUser extends UserEntity {
  passwordHash: string;
  isEmailVerified: boolean;
  lastLoginAt?: Date;
  refreshTokens: RefreshToken[];
}

export interface RefreshToken {
  id: string;
  token: string;
  expiresAt: Date;
  createdAt: Date;
  isRevoked: boolean;
}

export class AuthUserEntity implements AuthUser {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly name: string,
    public readonly role: 'admin' | 'user',
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
    public readonly passwordHash: string,
    public readonly isEmailVerified: boolean,
    public readonly lastLoginAt: Date | undefined,
    public readonly refreshTokens: RefreshToken[]
  ) {}

  static create(data: Omit<AuthUser, 'id' | 'createdAt' | 'updatedAt' | 'refreshTokens'>): AuthUserEntity {
    const now = new Date();
    const id = crypto.randomUUID();
    
    return new AuthUserEntity(
      id,
      data.email,
      data.name,
      data.role,
      now,
      now,
      data.passwordHash,
      data.isEmailVerified,
      data.lastLoginAt,
      []
    );
  }

  static reconstruct(data: Omit<AuthUser, 'refreshTokens'> & { id: string; createdAt: Date; updatedAt: Date }): AuthUserEntity {
    return new AuthUserEntity(
      data.id,
      data.email,
      data.name,
      data.role,
      data.createdAt,
      data.updatedAt,
      data.passwordHash,
      data.isEmailVerified,
      data.lastLoginAt,
      []
    );
  }

  addRefreshToken(token: string, expiresAt: Date): void {
    const refreshToken: RefreshToken = {
      id: crypto.randomUUID(),
      token,
      expiresAt,
      createdAt: new Date(),
      isRevoked: false
    };
    
    this.refreshTokens.push(refreshToken);
  }

  revokeRefreshToken(tokenId: string): void {
    const token = this.refreshTokens.find(t => t.id === tokenId);
    if (token) {
      token.isRevoked = true;
    }
  }

  revokeAllRefreshTokens(): void {
    this.refreshTokens.forEach(token => {
      token.isRevoked = true;
    });
  }

  getValidRefreshTokens(): RefreshToken[] {
    const now = new Date();
    return this.refreshTokens.filter(
      token => !token.isRevoked && token.expiresAt > now
    );
  }
}
