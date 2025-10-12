import { RefreshTokenUseCase } from '../interfaces/auth-use-cases.interface';
import { RefreshTokenDto, RefreshResponseDto } from '../dtos';
import { AuthRepository } from '@domain/interfaces/repository.interface';
import { TokenGenerator } from '@domain/interfaces/token-generator.interface';

export class RefreshTokenUseCaseImpl implements RefreshTokenUseCase {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly tokenGenerator: TokenGenerator
  ) {}

  async execute(request: RefreshTokenDto): Promise<RefreshResponseDto> {
    // Validações de entrada
    this.validateRefreshTokenRequest(request);

    // Verificar se o refresh token é válido
    const payload = await this.tokenGenerator.verifyRefreshToken(request.refreshToken);
    if (!payload) {
      throw new Error('Invalid refresh token');
    }

    // Buscar usuário
    const user = await this.authRepository.findById(payload.userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Gerar novos tokens
    const accessToken = await this.tokenGenerator.generateAccessToken(user.id);
    const refreshToken = await this.tokenGenerator.generateRefreshToken(user.id);

    return {
      accessToken,
      refreshToken
    };
  }

  private validateRefreshTokenRequest(request: RefreshTokenDto): void {
    if (!request.refreshToken || request.refreshToken.trim().length === 0) {
      throw new Error('Refresh token is required');
    }
  }
}
