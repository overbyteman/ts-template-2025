import { RegisterUserUseCase } from '../interfaces/auth-use-cases.interface';
import { RegisterUserDto, UserResponseDto } from '../dtos';
import { AuthService } from '../../domain/services/auth.service';

export class RegisterUserUseCaseImpl implements RegisterUserUseCase {
  constructor(private readonly authService: AuthService) {}

  async execute(request: RegisterUserDto): Promise<UserResponseDto> {
    // Validações de entrada
    this.validateRegisterRequest(request);

    const user = await this.authService.register(request);

    return this.mapToUserResponseDto(user);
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
