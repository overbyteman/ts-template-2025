import { 
  RegisterUserUseCaseImpl,
  LoginUserUseCaseImpl,
  RefreshTokenUseCaseImpl,
  LogoutUserUseCaseImpl,
  GetCurrentUserUseCaseImpl
} from '../use-cases';
import { AuthService } from '../../domain/services/auth.service';
import { AuthRepository } from '../../domain/interfaces/auth-repository.interface';
import { TokenGenerator } from '../../domain/interfaces/token-generator.interface';

export class AuthHandler {
  public readonly registerUser: RegisterUserUseCaseImpl;
  public readonly loginUser: LoginUserUseCaseImpl;
  public readonly refreshToken: RefreshTokenUseCaseImpl;
  public readonly logoutUser: LogoutUserUseCaseImpl;
  public readonly getCurrentUser: GetCurrentUserUseCaseImpl;

  constructor(
    authService: AuthService,
    authRepository: AuthRepository,
    tokenGenerator: TokenGenerator
  ) {
    this.registerUser = new RegisterUserUseCaseImpl(authService);
    this.loginUser = new LoginUserUseCaseImpl(authService);
    this.refreshToken = new RefreshTokenUseCaseImpl(authService);
    this.logoutUser = new LogoutUserUseCaseImpl(authService);
    this.getCurrentUser = new GetCurrentUserUseCaseImpl(authRepository, tokenGenerator);
  }
}
