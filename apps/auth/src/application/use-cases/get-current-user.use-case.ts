import { GetCurrentUserUseCase } from '../interfaces/auth-use-cases.interface';
import { UserResponseDto } from '../dtos';
import { AuthRepository } from '../../domain/interfaces/auth-repository.interface';
import { TokenGenerator } from '../../domain/interfaces/token-generator.interface';

export class GetCurrentUserUseCaseImpl implements GetCurrentUserUseCase {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly tokenGenerator: TokenGenerator
  ) {}

  async execute(token: string): Promise<UserResponseDto> {
    // Validações de entrada
    this.validateToken(token);

    const tokenData = this.tokenGenerator.verifyAccessToken(token);
    if (!tokenData) {
      throw new Error('Invalid or expired token');
    }

    const user = await this.authRepository.findById(tokenData.userId);
    if (!user) {
      throw new Error('User not found');
    }

    return this.mapToUserResponseDto(user);
  }

  private validateToken(token: string): void {
    if (!token || token.trim().length === 0) {
      throw new Error('Token is required');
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
