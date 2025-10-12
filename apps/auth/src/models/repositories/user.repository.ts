import { db, User, NewUser } from '../../infrastructure/database/connection';
import { AuthRepository } from '@domain/interfaces/auth-repository.interface';
import { AuthUserEntity } from '@domain/entities/user.entity';
import { PasswordHashResult } from '@domain/interfaces/password-hasher.interface';
import { PQCJWTResult } from '@domain/interfaces/token-generator.interface';
import { loggerFactory } from '../../../../../libs/observability/src/logging/logger-factory';

const logger = loggerFactory.createLogger();

export class UserRepository implements AuthRepository {
  async findByEmail(email: string): Promise<AuthUserEntity | null> {
    logger.info('🔍 UserRepository.findByEmail called with:', { email });
    const result = await db.findUserByEmail(email);
    logger.info('🔍 UserRepository.findByEmail result:', { found: !!result, id: result?.id, email: result?.email });
    if (!result) return null;
    
    return this.mapToAuthUserEntity(result);
  }

  async findById(id: string): Promise<AuthUserEntity | null> {
    logger.info('🔍 UserRepository.findById called with:', { id });
    const result = await db.findUserById(id);
    logger.info('🔍 UserRepository.findById result:', { found: !!result, id: result?.id });
    if (!result) return null;
    
    return this.mapToAuthUserEntity(result);
  }

  async save(user: AuthUserEntity): Promise<AuthUserEntity> {
    logger.info('🔍 UserRepository.save called with:', { 
      id: user.id, 
      idType: typeof user.id,
      idString: JSON.stringify(user.id),
      email: user.email 
    });
    
    const existingUser = await this.findById(user.id);
    
    console.log('🔍 Save user:', { 
      id: user.id, 
      email: user.email, 
      existingUser: !!existingUser,
      existingUserId: existingUser?.id,
      existingUserEmail: existingUser?.email
    });
    
    if (existingUser) {
      logger.info('✅ Updating existing user');
      logger.info('🔍 Existing user details:', { id: existingUser.id, email: existingUser.email });
      // Update existing user
      const userData: User = {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        password_hash: user.passwordHash.hash,
        password_salt: user.passwordHash.salt,
        password_algorithm: user.passwordHash.algorithm,
        password_parameters: JSON.stringify(user.passwordHash.parameters),
        is_email_verified: user.isEmailVerified,
        last_login_at: user.lastLoginAt,
        created_at: existingUser.passwordHash.timestamp, // Keep original created_at
        updated_at: new Date(),
      };

      logger.info('🔍 About to call db.updateUser');
      try {
        const result = await db.updateUser(userData);
        logger.info('✅ User updated via db.updateUser');
        return this.mapToAuthUserEntity(result);
      } catch (error) {
        logger.error('❌ Error updating user:', error);
        throw error;
      }
    } else {
      logger.info('❌ Creating new user (should not happen during login)');
      logger.info('🔍 User details for creation:', { id: user.id, email: user.email });
      // Create new user
      const newUser: NewUser = {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        password_hash: user.passwordHash.hash,
        password_salt: null,
        password_algorithm: 'argon2id',
        password_parameters: null,
        is_email_verified: user.isEmailVerified,
        last_login_at: user.lastLoginAt,
        created_at: new Date(),
        updated_at: new Date(),
      };

      logger.info('🔍 About to call db.createUser');
      try {
        const result = await db.createUser(newUser);
        logger.info('✅ User created via db.createUser');
        return this.mapToAuthUserEntity(result);
      } catch (error) {
        logger.error('❌ Error creating user:', error);
        throw error;
      }
    }
  }

  async delete(id: string): Promise<void> {
    await db.deleteUser(id);
  }

  async findAll(): Promise<AuthUserEntity[]> {
    const results = await db.findAllUsers();
    return results.map(user => this.mapToAuthUserEntity(user));
  }

  async findByRefreshToken(token: string): Promise<AuthUserEntity | null> {
    logger.info('🔍 UserRepository.findByRefreshToken called with:', { token: token.substring(0, 20) + '...' });
    const result = await db.findUserByRefreshToken(token);
    logger.info('🔍 UserRepository.findByRefreshToken result:', { found: !!result, id: result?.id });
    if (!result) return null;
    
    return this.mapToAuthUserEntity(result);
  }

  private mapToAuthUserEntity(user: User): AuthUserEntity {
    return AuthUserEntity.reconstruct({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.created_at,
      updatedAt: user.updated_at,
      passwordHash: {
        hash: user.password_hash,
        salt: user.password_salt || '',
        algorithm: user.password_algorithm || 'argon2id',
        parameters: user.password_parameters ? JSON.parse(user.password_parameters) : {},
        timestamp: user.created_at,
      },
      isEmailVerified: user.is_email_verified,
      lastLoginAt: user.last_login_at || undefined,
    });
  }

  async updateLastLogin(userId: string, loginAt: Date): Promise<void> {
    logger.info('🔍 UserRepository.updateLastLogin called with:', { userId, loginAt });
    await db.updateLastLogin(userId, loginAt);
    logger.info('✅ User last login updated');
  }

  async revokeRefreshToken(userId: string, tokenId: string): Promise<void> {
    logger.info('🔍 UserRepository.revokeRefreshToken called with:', { userId, tokenId });
    await db.revokeRefreshToken(tokenId);
    logger.info('✅ Refresh token revoked');
  }

  async revokeAllRefreshTokens(userId: string): Promise<void> {
    logger.info('🔍 UserRepository.revokeAllRefreshTokens called with:', { userId });
    await db.revokeAllRefreshTokens(userId);
    logger.info('✅ All refresh tokens revoked');
  }

  async saveRefreshToken(userId: string, token: string, expiresAt: Date): Promise<void> {
    logger.info('🔍 UserRepository.saveRefreshToken called with:', { userId, expiresAt });
    await db.saveRefreshToken(userId, token, expiresAt);
    logger.info('✅ Refresh token saved');
  }
}