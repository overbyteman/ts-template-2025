import { AuthService } from '../services/auth.service';
import { 
  RegisterUserDto, 
  LoginUserDto, 
  RefreshTokenDto, 
  LogoutUserDto 
} from '@application/dtos';

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  async register(request: RegisterUserDto) {
    try {
      const result = await this.authService.register(request);
      return {
        success: true,
        data: result,
        message: 'User registered successfully'
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Registration failed',
        message: 'Failed to register user'
      };
    }
  }

  async login(request: LoginUserDto) {
    try {
      const result = await this.authService.login(request);
      return {
        success: true,
        data: result,
        message: 'Login successful'
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Login failed',
        message: 'Invalid credentials'
      };
    }
  }

  async refreshToken(request: RefreshTokenDto) {
    try {
      const result = await this.authService.refreshToken(request);
      return {
        success: true,
        data: result,
        message: 'Token refreshed successfully'
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Token refresh failed',
        message: 'Invalid refresh token'
      };
    }
  }

  async logout(request: LogoutUserDto) {
    try {
      await this.authService.logout(request);
      return {
        success: true,
        message: 'Logout successful'
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Logout failed',
        message: 'Failed to logout'
      };
    }
  }

  async getCurrentUser(userId: string) {
    try {
      const result = await this.authService.getCurrentUser(userId);
      return {
        success: true,
        data: result,
        message: 'User retrieved successfully'
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get user',
        message: 'User not found'
      };
    }
  }
}
