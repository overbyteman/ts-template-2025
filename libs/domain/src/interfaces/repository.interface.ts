import { UserEntity, AuthUserEntity } from '../entities/user.entity';

// Interface genérica para persistência
export interface Repository<T, ID> {
  findById(id: ID): Promise<T | null>;
  save(entity: T): Promise<T>;
  delete(id: ID): Promise<void>;
  findAll(): Promise<T[]>;
}

// Gateway para persistência de usuários
export interface UserRepository extends Repository<UserEntity, string> {
  findByEmail(email: string): Promise<UserEntity | null>;
}

// Gateway para persistência de usuários autenticados
export interface AuthRepository extends Repository<AuthUserEntity, string> {
  findByEmail(email: string): Promise<AuthUserEntity | null>;
  findByRefreshToken(token: string): Promise<AuthUserEntity | null>;
  updateLastLogin(userId: string, loginAt: Date): Promise<void>;
  revokeRefreshToken(userId: string, tokenId: string): Promise<void>;
  revokeAllRefreshTokens(userId: string): Promise<void>;
  saveRefreshToken(userId: string, token: string, expiresAt: Date): Promise<void>;
}
