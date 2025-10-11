import { describe, test, expect, beforeEach, mock } from 'bun:test';
import { AuthService } from '../../src/domain/services/auth.service';
import { AuthRepository } from '../../src/domain/interfaces/auth-repository.interface';
import { PasswordHasher } from '../../src/domain/interfaces/password-hasher.interface';
import { TokenGenerator } from '../../src/domain/interfaces/token-generator.interface';
import { AuthUserEntity } from '../../src/domain/entities/auth-user.entity';

// Mock implementations
const mockAuthRepository: AuthRepository = {
  findById: mock(() => Promise.resolve(null)),
  findByEmail: mock(() => Promise.resolve(null)),
  save: mock(() => Promise.resolve({} as AuthUserEntity)),
  findAll: mock(() => Promise.resolve([]))
};

const mockPasswordHasher: PasswordHasher = {
  hash: mock(() => Promise.resolve('hashed_password')),
  verify: mock(() => Promise.resolve(true))
};

const mockTokenGenerator: TokenGenerator = {
  generateAccessToken: mock(() => 'access_token'),
  generateRefreshToken: mock(() => 'refresh_token'),
  verifyAccessToken: mock(() => ({ userId: 'user_id', email: 'test@example.com', role: 'user' })),
  verifyRefreshToken: mock(() => ({ type: 'refresh', timestamp: Date.now() }))
};

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    // Reset mocks
    mockAuthRepository.findById.mockClear();
    mockAuthRepository.findByEmail.mockClear();
    mockAuthRepository.save.mockClear();
    mockPasswordHasher.hash.mockClear();
    mockPasswordHasher.verify.mockClear();
    mockTokenGenerator.generateAccessToken.mockClear();
    mockTokenGenerator.generateRefreshToken.mockClear();

    authService = new AuthService(
      mockAuthRepository,
      mockPasswordHasher,
      mockTokenGenerator
    );
  });

  describe('register', () => {
    test('should register a new user successfully', async () => {
      // Arrange
      const registerRequest = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
        role: 'user' as const
      };

      const mockUser = AuthUserEntity.create({
        email: registerRequest.email,
        name: registerRequest.name,
        role: registerRequest.role,
        passwordHash: 'hashed_password',
        isEmailVerified: false,
        lastLoginAt: undefined
      });

      mockAuthRepository.findByEmail.mockResolvedValue(null);
      mockPasswordHasher.hash.mockResolvedValue('hashed_password');
      mockAuthRepository.save.mockResolvedValue(mockUser);

      // Act
      const result = await authService.register(registerRequest);

      // Assert
      expect(mockAuthRepository.findByEmail).toHaveBeenCalledWith(registerRequest.email);
      expect(mockPasswordHasher.hash).toHaveBeenCalledWith(registerRequest.password);
      expect(mockAuthRepository.save).toHaveBeenCalled();
      expect(result).toBeDefined();
      expect(result.email).toBe(registerRequest.email);
    });

    test('should throw error if user already exists', async () => {
      // Arrange
      const registerRequest = {
        email: 'existing@example.com',
        password: 'password123',
        name: 'Test User'
      };

      const existingUser = AuthUserEntity.create({
        email: registerRequest.email,
        name: 'Existing User',
        role: 'user',
        passwordHash: 'existing_hash',
        isEmailVerified: false,
        lastLoginAt: undefined
      });

      mockAuthRepository.findByEmail.mockResolvedValue(existingUser);

      // Act & Assert
      await expect(authService.register(registerRequest)).rejects.toThrow('User already exists with this email');
    });
  });

  describe('login', () => {
    test('should login user successfully', async () => {
      // Arrange
      const loginRequest = {
        email: 'test@example.com',
        password: 'password123'
      };

      const mockUser = AuthUserEntity.create({
        email: loginRequest.email,
        name: 'Test User',
        role: 'user',
        passwordHash: 'hashed_password',
        isEmailVerified: false,
        lastLoginAt: undefined
      });

      mockAuthRepository.findByEmail.mockResolvedValue(mockUser);
      mockPasswordHasher.verify.mockResolvedValue(true);
      mockTokenGenerator.generateAccessToken.mockReturnValue('access_token');
      mockTokenGenerator.generateRefreshToken.mockReturnValue('refresh_token');
      mockAuthRepository.save.mockResolvedValue(mockUser);

      // Act
      const result = await authService.login(loginRequest);

      // Assert
      expect(mockAuthRepository.findByEmail).toHaveBeenCalledWith(loginRequest.email);
      expect(mockPasswordHasher.verify).toHaveBeenCalledWith(loginRequest.password, mockUser.passwordHash);
      expect(mockTokenGenerator.generateAccessToken).toHaveBeenCalled();
      expect(mockTokenGenerator.generateRefreshToken).toHaveBeenCalled();
      expect(result).toBeDefined();
      expect(result.accessToken).toBe('access_token');
      expect(result.refreshToken).toBe('refresh_token');
    });

    test('should throw error for invalid credentials', async () => {
      // Arrange
      const loginRequest = {
        email: 'test@example.com',
        password: 'wrongpassword'
      };

      mockAuthRepository.findByEmail.mockResolvedValue(null);

      // Act & Assert
      await expect(authService.login(loginRequest)).rejects.toThrow('Invalid credentials');
    });

    test('should throw error for invalid password', async () => {
      // Arrange
      const loginRequest = {
        email: 'test@example.com',
        password: 'wrongpassword'
      };

      const mockUser = AuthUserEntity.create({
        email: loginRequest.email,
        name: 'Test User',
        role: 'user',
        passwordHash: 'hashed_password',
        isEmailVerified: false,
        lastLoginAt: undefined
      });

      mockAuthRepository.findByEmail.mockResolvedValue(mockUser);
      mockPasswordHasher.verify.mockResolvedValue(false);

      // Act & Assert
      await expect(authService.login(loginRequest)).rejects.toThrow('Invalid credentials');
    });
  });

  describe('logout', () => {
    test('should logout user successfully', async () => {
      // Arrange
      const userId = 'user_id';
      const refreshToken = 'refresh_token';

      const mockUser = AuthUserEntity.create({
        email: 'test@example.com',
        name: 'Test User',
        role: 'user',
        passwordHash: 'hashed_password',
        isEmailVerified: false,
        lastLoginAt: undefined
      });

      mockUser.addRefreshToken(refreshToken, new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));

      mockAuthRepository.findById.mockResolvedValue(mockUser);
      mockAuthRepository.save.mockResolvedValue(mockUser);

      // Act
      await authService.logout(userId, refreshToken);

      // Assert
      expect(mockAuthRepository.findById).toHaveBeenCalledWith(userId);
      expect(mockAuthRepository.save).toHaveBeenCalled();
    });

    test('should throw error if user not found', async () => {
      // Arrange
      const userId = 'nonexistent_user';

      mockAuthRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(authService.logout(userId)).rejects.toThrow('User not found');
    });
  });
});
