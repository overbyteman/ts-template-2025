import { LoginUserUseCase } from '../interfaces/auth-use-cases.interface';
import { LoginUserDto, LoginResponseDto } from '../dtos';
import { AuthService } from '../../domain/services/auth.service';

export class LoginUserUseCaseImpl implements LoginUserUseCase {
  constructor(private readonly authService: AuthService) {}

  async execute(request: LoginUserDto): Promise<LoginResponseDto> {
    // Validações de entrada
    this.validateLoginRequest(request);

    const loginResult = await this.authService.login(request);

    return {
      user: this.mapToUserResponseDto(loginResult.user),
      accessToken: loginResult.accessToken,
      refreshToken: loginResult.refreshToken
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
