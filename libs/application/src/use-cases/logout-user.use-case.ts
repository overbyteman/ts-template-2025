import { LogoutUserUseCase } from '../interfaces/auth-use-cases.interface';
import { LogoutUserDto } from '../dtos';
import { AuthRepository } from '@domain/interfaces/repository.interface';
import { TokenGenerator } from '@domain/interfaces/token-generator.interface';

export class LogoutUserUseCaseImpl implements LogoutUserUseCase {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly tokenGenerator: TokenGenerator
  ) {}

  async execute(request: LogoutUserDto): Promise<void> {
    // Validações de entrada
    this.validateLogoutRequest(request);

    // Verificar se o token é válido
    const payload = await this.tokenGenerator.verifyAccessToken(request.token);
    if (!payload) {
      throw new Error('Invalid token');
    }

    // Buscar usuário
    const user = await this.authRepository.findById(payload.userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Invalidar sessão (implementar blacklist de tokens se necessário)
    // Por enquanto, apenas retornamos sucesso
    // Em uma implementação real, você adicionaria o token a uma blacklist
  }

  private validateLogoutRequest(request: LogoutUserDto): void {
    if (!request.token || request.token.trim().length === 0) {
      throw new Error('Token is required');
    }
  }
}
