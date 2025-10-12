import { RegisterUserUseCase } from '../interfaces/auth-use-cases.interface';
import { RegisterUserDto, UserResponseDto } from '../dtos';
import { AuthRepository } from '@domain/interfaces/repository.interface';
import { PasswordHasher } from '@domain/interfaces/password-hasher.interface';
import { TokenGenerator } from '@domain/interfaces/token-generator.interface';
import { EmailValidator } from '@shared/validation/email-validator';
import { AuthUserEntity } from '@domain/entities/user.entity';

export class RegisterUserUseCaseImpl implements RegisterUserUseCase {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenGenerator: TokenGenerator,
    private readonly emailValidator: EmailValidator
  ) {}

  async execute(request: RegisterUserDto): Promise<UserResponseDto> {
    // Validações de entrada
    this.validateRegisterRequest(request);

    // Verificar se usuário já existe
    const existingUser = await this.authRepository.findByEmail(request.email);
    if (existingUser) {
      throw new Error('User already exists with this email');
    }

    // Hash da senha
    const passwordHashResult = await this.passwordHasher.hash(request.password);

    // Criar usuário
    const user = AuthUserEntity.create({
      email: request.email,
      passwordHash: passwordHashResult.hash,
      name: request.name,
      role: request.role || 'user',
      isEmailVerified: false
    });

    // Salvar no repositório
    const savedUser = await this.authRepository.save(user);

    return this.mapToUserResponseDto(savedUser);
  }

  private validateRegisterRequest(request: RegisterUserDto): void {
    if (!request.email || !request.email.includes('@')) {
      throw new Error('Invalid email format');
    }

    if (!request.password || request.password.length < 6) {
      throw new Error('Password must be at least 6 characters long');
    }

    if (!request.name || request.name.trim().length < 2) {
      throw new Error('Name must be at least 2 characters long');
    }

    if (request.role && !['admin', 'user'].includes(request.role)) {
      throw new Error('Invalid role. Must be admin or user');
    }
  }

  private mapToUserResponseDto(user: any): UserResponseDto {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }
}
