import { db, User, NewUser } from '../database/connection';
import { AuthRepository } from '../../domain/interfaces/auth-repository.interface';
import { AuthUserEntity } from '../../domain/entities/auth-user.entity';
import { PasswordHashResult } from '../../../libs/domain/src/interfaces/password-hasher.interface';
import { PQCJWTResult } from '../../../libs/domain/src/interfaces/token-generator.interface';

export class UserRepository implements AuthRepository {
  async findByEmail(email: string): Promise<AuthUserEntity | null> {
    console.log('🔍 UserRepository.findByEmail called with:', { email });
    const result = await db.findUserByEmail(email);
    console.log('🔍 UserRepository.findByEmail result:', { found: !!result, id: result?.id, email: result?.email });
    if (!result) return null;
    
    return this.mapToAuthUserEntity(result);
  }

  async findById(id: string): Promise<AuthUserEntity | null> {
    console.log('🔍 UserRepository.findById called with:', { id });
    const result = await db.findUserById(id);
    console.log('🔍 UserRepository.findById result:', { found: !!result, id: result?.id });
    if (!result) return null;
    
    return this.mapToAuthUserEntity(result);
  }

  async save(user: AuthUserEntity): Promise<AuthUserEntity> {
    const existingUser = await this.findById(user.id);
    
    console.log('🔍 Save user:', { 
      id: user.id, 
      email: user.email, 
      existingUser: !!existingUser,
      existingUserId: existingUser?.id,
      existingUserEmail: existingUser?.email
    });
    
    if (existingUser) {
      console.log('✅ Updating existing user');
      console.log('🔍 Existing user details:', { id: existingUser.id, email: existingUser.email });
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

      console.log('🔍 About to call db.updateUser');
      try {
        const result = await db.updateUser(userData);
        console.log('✅ User updated via db.updateUser');
        return this.mapToAuthUserEntity(result);
      } catch (error) {
        console.error('❌ Error updating user:', error);
        throw error;
      }
    } else {
      console.log('❌ Creating new user (should not happen during login)');
      console.log('🔍 User details for creation:', { id: user.id, email: user.email });
      // Create new user
      const newUser: NewUser = {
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
        created_at: new Date(),
        updated_at: new Date(),
      };

      console.log('🔍 About to call db.createUser');
      try {
        const result = await db.createUser(newUser);
        console.log('✅ User created via db.createUser');
        return this.mapToAuthUserEntity(result);
      } catch (error) {
        console.error('❌ Error creating user:', error);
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
        salt: user.password_salt,
        algorithm: user.password_algorithm,
        parameters: user.password_parameters ? JSON.parse(user.password_parameters) : {},
        timestamp: user.created_at,
      },
      isEmailVerified: user.is_email_verified,
      lastLoginAt: user.last_login_at || undefined,
    });
  }
}