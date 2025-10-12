import { LoginUserUseCase } from '../interfaces/auth-use-cases.interface';
import { LoginUserDto, LoginResponseDto, UserResponseDto } from '../dtos';
import { AuthRepository } from '@domain/interfaces/repository.interface';
import { PasswordHasher } from '@domain/interfaces/password-hasher.interface';
import { TokenGenerator } from '@domain/interfaces/token-generator.interface';
import { AuthUserEntity } from '@domain/entities/user.entity';

export class LoginUserUseCaseImpl implements LoginUserUseCase {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenGenerator: TokenGenerator
  ) {}

  async execute(request: LoginUserDto): Promise<LoginResponseDto> {
    // Validações de entrada
    this.validateLoginRequest(request);

    // Buscar usuário por email
    const user = await this.authRepository.findByEmail(request.email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Verificar senha usando PQC
    const isPasswordValid = await this.passwordHasher.verify(request.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // Gerar tokens usando PQC
    const accessTokenResult = await this.tokenGenerator.generateAccessToken(
      user.id, 
      user.email, 
      user.role, 
      { 
        name: user.name,
        isEmailVerified: user.isEmailVerified 
      }
    );
    const refreshTokenResult = await this.tokenGenerator.generateRefreshToken(user.id);

    // Salvar refresh token no banco
    await this.authRepository.saveRefreshToken(user.id, refreshTokenResult.token, refreshTokenResult.expiresAt);

    // Atualizar último login
    await this.authRepository.updateLastLogin(user.id, new Date());

    return {
      user: this.mapToUserResponseDto(user),
      accessToken: accessTokenResult.token,
      refreshToken: refreshTokenResult.token
    };
  }

  private validateLoginRequest(request: LoginUserDto): void {
    if (!request.email || !request.email.includes('@')) {
      throw new Error('Invalid email format');
    }

    if (!request.password || request.password.length < 1) {
      throw new Error('Password is required');
    }
  }

  private mapToUserResponseDto(user: any): any {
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
