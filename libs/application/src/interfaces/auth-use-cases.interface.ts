import { UseCase } from '@domain/interfaces/use-case.interface';
import { 
  RegisterUserDto, 
  LoginUserDto, 
  RefreshTokenDto, 
  LogoutUserDto,
  UserResponseDto,
  LoginResponseDto,
  RefreshResponseDto
} from '../dtos';

export interface RegisterUserUseCase extends UseCase<RegisterUserDto, UserResponseDto> {}
export interface LoginUserUseCase extends UseCase<LoginUserDto, LoginResponseDto> {}
export interface RefreshTokenUseCase extends UseCase<RefreshTokenDto, RefreshResponseDto> {}
export interface LogoutUserUseCase extends UseCase<LogoutUserDto, void> {}
export interface GetCurrentUserUseCase extends UseCase<string, UserResponseDto> {}
