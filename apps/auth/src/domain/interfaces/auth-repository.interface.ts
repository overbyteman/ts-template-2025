import { AuthUserEntity } from '../entities/auth-user.entity';

export interface AuthRepository {
  findById(id: string): Promise<AuthUserEntity | null>;
  findByEmail(email: string): Promise<AuthUserEntity | null>;
  save(user: AuthUserEntity): Promise<AuthUserEntity>;
  delete(id: string): Promise<void>;
  findAll(): Promise<AuthUserEntity[]>;
}
