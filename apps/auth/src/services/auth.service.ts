import { 
  RegisterUserUseCase, 
  LoginUserUseCase, 
  RefreshTokenUseCase, 
  LogoutUserUseCase, 
  GetCurrentUserUseCase 
} from '@application/interfaces/auth-use-cases.interface';
import { 
  RegisterUserDto, 
  LoginUserDto, 
  RefreshTokenDto, 
  LogoutUserDto,
  UserResponseDto,
  LoginResponseDto,
  RefreshResponseDto
} from '@application/dtos';

export class AuthService {
  constructor(
    private readonly registerUserUseCase: RegisterUserUseCase,
    private readonly loginUserUseCase: LoginUserUseCase,
    private readonly refreshTokenUseCase: RefreshTokenUseCase,
    private readonly logoutUserUseCase: LogoutUserUseCase,
    private readonly getCurrentUserUseCase: GetCurrentUserUseCase
  ) {}

  async register(request: RegisterUserDto): Promise<UserResponseDto> {
    return this.registerUserUseCase.execute(request);
  }

  async login(request: LoginUserDto): Promise<LoginResponseDto> {
    return this.loginUserUseCase.execute(request);
  }

  async refreshToken(request: RefreshTokenDto): Promise<RefreshResponseDto> {
    return this.refreshTokenUseCase.execute(request);
  }

  async logout(request: LogoutUserDto): Promise<void> {
    return this.logoutUserUseCase.execute(request);
  }

  async getCurrentUser(userId: string): Promise<UserResponseDto> {
    return this.getCurrentUserUseCase.execute(userId);
  }
}
