import { eq, and } from 'drizzle-orm';
import { db, users, refreshTokens, type User, type NewUser, type RefreshToken, type NewRefreshToken } from '../db/database';
import { AuthRepository } from '../../domain/interfaces/auth-repository.interface';
import { AuthUserEntity } from '../../domain/entities/auth-user.entity';

export class DrizzleAuthRepository implements AuthRepository {
  async findById(id: string): Promise<AuthUserEntity | null> {
    try {
      const user = await db.select().from(users).where(eq(users.id, id)).get();
      
      if (!user) {
        return null;
      }

      const userRefreshTokens = await db
        .select()
        .from(refreshTokens)
        .where(and(eq(refreshTokens.userId, id), eq(refreshTokens.isRevoked, false)))
        .all();

      return this.mapToAuthUserEntity(user, userRefreshTokens);
    } catch (error) {
      throw new Error(`Failed to find user by id: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async findByEmail(email: string): Promise<AuthUserEntity | null> {
    try {
      const user = await db.select().from(users).where(eq(users.email, email)).get();
      
      if (!user) {
        return null;
      }

      const userRefreshTokens = await db
        .select()
        .from(refreshTokens)
        .where(and(eq(refreshTokens.userId, user.id), eq(refreshTokens.isRevoked, false)))
        .all();

      return this.mapToAuthUserEntity(user, userRefreshTokens);
    } catch (error) {
      throw new Error(`Failed to find user by email: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async save(user: AuthUserEntity): Promise<AuthUserEntity> {
    try {
      const userData: NewUser = {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        passwordHash: user.passwordHash,
        isEmailVerified: user.isEmailVerified,
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt,
        updatedAt: new Date()
      };

      // Upsert user
      await db.insert(users).values(userData).onConflictDoUpdate({
        target: users.id,
        set: {
          email: userData.email,
          name: userData.name,
          role: userData.role,
          passwordHash: userData.passwordHash,
          isEmailVerified: userData.isEmailVerified,
          lastLoginAt: userData.lastLoginAt,
          updatedAt: userData.updatedAt
        }
      });

      // Save refresh tokens
      for (const token of user.refreshTokens) {
        const tokenData: NewRefreshToken = {
          id: token.id,
          userId: user.id,
          token: token.token,
          expiresAt: token.expiresAt,
          isRevoked: token.isRevoked,
          createdAt: token.createdAt
        };

        await db.insert(refreshTokens).values(tokenData).onConflictDoUpdate({
          target: refreshTokens.id,
          set: {
            token: tokenData.token,
            expiresAt: tokenData.expiresAt,
            isRevoked: tokenData.isRevoked
          }
        });
      }

      return await this.findById(user.id) as AuthUserEntity;
    } catch (error) {
      throw new Error(`Failed to save user: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      // Delete refresh tokens first (cascade should handle this, but being explicit)
      await db.delete(refreshTokens).where(eq(refreshTokens.userId, id));
      
      // Delete user
      await db.delete(users).where(eq(users.id, id));
    } catch (error) {
      throw new Error(`Failed to delete user: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async findAll(): Promise<AuthUserEntity[]> {
    try {
      const allUsers = await db.select().from(users).all();
      
      const result: AuthUserEntity[] = [];
      
      for (const user of allUsers) {
        const userRefreshTokens = await db
          .select()
          .from(refreshTokens)
          .where(and(eq(refreshTokens.userId, user.id), eq(refreshTokens.isRevoked, false)))
          .all();

        result.push(this.mapToAuthUserEntity(user, userRefreshTokens));
      }

      return result;
    } catch (error) {
      throw new Error(`Failed to find all users: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private mapToAuthUserEntity(user: User, userRefreshTokens: RefreshToken[]): AuthUserEntity {
    return new AuthUserEntity(
      user.id,
      user.email,
      user.name,
      user.role,
      user.createdAt,
      user.updatedAt,
      user.passwordHash,
      user.isEmailVerified,
      user.lastLoginAt || undefined,
      userRefreshTokens.map(token => ({
        id: token.id,
        token: token.token,
        expiresAt: token.expiresAt,
        createdAt: token.createdAt,
        isRevoked: token.isRevoked
      }))
    );
  }
}
