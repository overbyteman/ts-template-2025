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
    const verificationResult = await this.tokenGenerator.verifyRefreshToken(request.refreshToken);
    if (!verificationResult.valid || !verificationResult.payload) {
      throw new Error('Invalid refresh token');
    }

    // Buscar usuário pelo refresh token
    const user = await this.authRepository.findByRefreshToken(request.refreshToken);
    if (!user) {
      throw new Error('User not found');
    }

    // Gerar novos tokens usando PQC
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

    // Salvar novo refresh token no banco
    await this.authRepository.saveRefreshToken(user.id, refreshTokenResult.token, refreshTokenResult.expiresAt);

    return {
      accessToken: accessTokenResult.token,
      refreshToken: refreshTokenResult.token
    };
  }

  private validateRefreshTokenRequest(request: RefreshTokenDto): void {
    if (!request.refreshToken || request.refreshToken.trim().length === 0) {
      throw new Error('Refresh token is required');
    }
  }
}
