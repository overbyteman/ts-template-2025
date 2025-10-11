import { LogoutUserUseCase } from '../interfaces/auth-use-cases.interface';
import { LogoutUserDto } from '../dtos';
import { AuthService } from '../../domain/services/auth.service';

export class LogoutUserUseCaseImpl implements LogoutUserUseCase {
  constructor(private readonly authService: AuthService) {}

  async execute(request: LogoutUserDto): Promise<void> {
    // Validações de entrada
    this.validateLogoutRequest(request);

    await this.authService.logout(request.userId, request.refreshToken);
  }

  private validateLogoutRequest(request: LogoutUserDto): void {
    if (!request.userId || request.userId.trim().length === 0) {
      throw new Error('User ID is required');
    }
  }
}
