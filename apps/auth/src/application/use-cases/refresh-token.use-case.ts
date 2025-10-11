import { RefreshTokenUseCase } from '../interfaces/auth-use-cases.interface';
import { RefreshTokenDto, RefreshResponseDto } from '../dtos';
import { AuthService } from '../../domain/services/auth.service';

export class RefreshTokenUseCaseImpl implements RefreshTokenUseCase {
  constructor(private readonly authService: AuthService) {}

  async execute(request: RefreshTokenDto): Promise<RefreshResponseDto> {
    // Validações de entrada
    this.validateRefreshTokenRequest(request);

    const refreshResult = await this.authService.refreshToken(request.refreshToken);

    return {
      accessToken: refreshResult.accessToken,
      refreshToken: refreshResult.refreshToken
    };
  }

  private validateRefreshTokenRequest(request: RefreshTokenDto): void {
    if (!request.refreshToken || request.refreshToken.trim().length === 0) {
      throw new Error('Refresh token is required');
    }
  }
}
