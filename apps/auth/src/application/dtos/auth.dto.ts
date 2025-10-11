export interface RegisterUserDto {
  email: string;
  password: string;
  name: string;
  role?: 'admin' | 'user';
}

export interface LoginUserDto {
  email: string;
  password: string;
}

export interface RefreshTokenDto {
  refreshToken: string;
}

export interface LogoutUserDto {
  userId: string;
  refreshToken?: string;
}

export interface UserResponseDto {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  isEmailVerified: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface LoginResponseDto {
  user: UserResponseDto;
  accessToken: string;
  refreshToken: string;
}

export interface RefreshResponseDto {
  accessToken: string;
  refreshToken: string;
}
