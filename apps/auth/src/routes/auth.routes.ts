import { Elysia } from "elysia";
import { AuthController } from '../controllers/auth.handler';
import { container } from '../infrastructure/container';
import { 
  RegisterUserUseCaseImpl,
  LoginUserUseCaseImpl,
  RefreshTokenUseCaseImpl,
  LogoutUserUseCaseImpl,
  GetCurrentUserUseCaseImpl
} from '@application/use-cases';
import { AuthService } from '../services/auth.service';

// Create use case instances
const registerUserUseCase = new RegisterUserUseCaseImpl(
  container.authRepository,
  container.passwordHasher,
  container.tokenGenerator,
  container.emailValidator
);

const loginUserUseCase = new LoginUserUseCaseImpl(
  container.authRepository,
  container.passwordHasher,
  container.tokenGenerator
);

const refreshTokenUseCase = new RefreshTokenUseCaseImpl(
  container.authRepository,
  container.tokenGenerator
);

const logoutUserUseCase = new LogoutUserUseCaseImpl(
  container.authRepository,
  container.tokenGenerator
);

console.log('🔐 Creating GetCurrentUserUseCase with container.tokenGenerator:', !!container.tokenGenerator);
const getCurrentUserUseCase = new GetCurrentUserUseCaseImpl(
  container.authRepository,
  container.tokenGenerator
);
console.log('🔐 GetCurrentUserUseCase created successfully');

// Create service and controller
const authService = new AuthService(
  registerUserUseCase,
  loginUserUseCase,
  refreshTokenUseCase,
  logoutUserUseCase,
  getCurrentUserUseCase
);

const authController = new AuthController(authService);

export const authRoutes = new Elysia({ prefix: "/auth" })
  
  // Sign Up
  .post("/signup", async ({ body, set }) => {
    const result = await authController.register(body as any);
    
    if (result.success) {
      set.status = 201;
    } else {
      set.status = 400;
    }
    
    return result;
  }, {
    detail: {
      tags: ['Auth'],
      summary: 'User registration',
      description: 'Register a new user with email and password',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email', 'password', 'name'],
              properties: {
                email: { 
                  type: 'string', 
                  format: 'email',
                  example: 'user@example.com'
                },
                password: { 
                  type: 'string', 
                  minLength: 6,
                  example: 'password123'
                },
                name: {
                  type: 'string',
                  example: 'John Doe'
                },
                role: {
                  type: 'string',
                  enum: ['user', 'admin'],
                  example: 'user'
                }
              }
            }
          }
        }
      },
      responses: {
        201: {
          description: 'User registered successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: {
                    type: 'object',
                    properties: {
                      id: { type: 'string', format: 'uuid' },
                      email: { type: 'string', format: 'email' },
                      name: { type: 'string' },
                      role: { type: 'string', enum: ['user', 'admin'] },
                      isEmailVerified: { type: 'boolean' },
                      lastLoginAt: { type: 'string', format: 'date-time' },
                      createdAt: { type: 'string', format: 'date-time' },
                      updatedAt: { type: 'string', format: 'date-time' }
                    }
                  },
                  message: { type: 'string', example: 'User registered successfully' }
                }
              }
            }
          }
        },
        400: {
          description: 'Registration failed',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: false },
                  error: { type: 'string' },
                  message: { type: 'string' }
                }
              }
            }
          }
        }
      }
    }
  })
  
  // Sign In
  .post("/signin", async ({ body, set }) => {
    const result = await authController.login(body as any);
    
    if (!result.success) {
      set.status = 401;
    }
    
    return result;
  }, {
    detail: {
      tags: ['Auth'],
      summary: 'User login',
      description: 'Authenticate user with email and password',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email', 'password'],
              properties: {
                email: { 
                  type: 'string', 
                  format: 'email',
                  example: 'user@example.com'
                },
                password: { 
                  type: 'string',
                  example: 'password123'
                }
              }
            }
          }
        }
      },
      responses: {
        200: {
          description: 'Login successful',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: {
                    type: 'object',
                    properties: {
                      user: {
                        type: 'object',
                        properties: {
                          id: { type: 'string', format: 'uuid' },
                          email: { type: 'string', format: 'email' },
                          name: { type: 'string' },
                          role: { type: 'string', enum: ['user', 'admin'] },
                          isEmailVerified: { type: 'boolean' },
                          lastLoginAt: { type: 'string', format: 'date-time' },
                          createdAt: { type: 'string', format: 'date-time' },
                          updatedAt: { type: 'string', format: 'date-time' }
                        }
                      },
                      accessToken: { type: 'string' },
                      refreshToken: { type: 'string' }
                    }
                  },
                  message: { type: 'string', example: 'Login successful' }
                }
              }
            }
          }
        },
        401: {
          description: 'Login failed',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: false },
                  error: { type: 'string' },
                  message: { type: 'string' }
                }
              }
            }
          }
        }
      }
    }
  })
  
  // Sign Out
  .post("/signout", async ({ headers, set }) => {
    const authHeader = headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      set.status = 401;
      return {
        success: false,
        error: "Authorization header required",
        message: "Unauthorized"
      };
    }
    
    const sessionToken = authHeader.substring(7);
    const result = await authController.logout({ token: sessionToken });
    
    if (!result.success) {
      set.status = 400;
    }
    
    return result;
  }, {
    detail: {
      tags: ['Auth'],
      summary: 'User logout',
      description: 'Sign out user and invalidate session',
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: 'Logout successful',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  message: { type: 'string', example: 'Logout successful' }
                }
              }
            }
          }
        },
        400: {
          description: 'Logout failed',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: false },
                  error: { type: 'string' },
                  message: { type: 'string' }
                }
              }
            }
          }
        }
      }
    }
  })
  
  // Refresh Token
  .post("/refresh", async ({ body, set }) => {
    const result = await authController.refreshToken(body as any);
    
    if (!result.success) {
      set.status = 401;
    }
    
    return result;
  }, {
    detail: {
      tags: ['Auth'],
      summary: 'Refresh token',
      description: 'Refresh access token using refresh token',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['refreshToken'],
              properties: {
                refreshToken: { 
                  type: 'string',
                  example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
                }
              }
            }
          }
        }
      },
      responses: {
        200: {
          description: 'Token refreshed successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: {
                    type: 'object',
                    properties: {
                      accessToken: { type: 'string' },
                      refreshToken: { type: 'string' }
                    }
                  },
                  message: { type: 'string', example: 'Token refreshed successfully' }
                }
              }
            }
          }
        },
        401: {
          description: 'Token refresh failed',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: false },
                  error: { type: 'string' },
                  message: { type: 'string' }
                }
              }
            }
          }
        }
      }
    }
  })
  
  // Get Current User
  .get("/me", async ({ headers, set }) => {
    const authHeader = headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      set.status = 401;
      return {
        success: false,
        error: "Authorization header required",
        message: "Unauthorized"
      };
    }
    
    const sessionToken = authHeader.substring(7);
    // TODO: Extract user ID from token
    const result = await authController.getCurrentUser(sessionToken);
    
    if (!result.success) {
      set.status = 401;
    }
    
    return result;
  }, {
    detail: {
      tags: ['Auth'],
      summary: 'Get current user',
      description: 'Get current user information',
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: 'User retrieved successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: {
                    type: 'object',
                    properties: {
                      id: { type: 'string', format: 'uuid' },
                      email: { type: 'string', format: 'email' },
                      name: { type: 'string' },
                      role: { type: 'string', enum: ['user', 'admin'] },
                      isEmailVerified: { type: 'boolean' },
                      lastLoginAt: { type: 'string', format: 'date-time' },
                      createdAt: { type: 'string', format: 'date-time' },
                      updatedAt: { type: 'string', format: 'date-time' }
                    }
                  },
                  message: { type: 'string', example: 'User retrieved successfully' }
                }
              }
            }
          }
        },
        401: {
          description: 'User not found or unauthorized',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: false },
                  error: { type: 'string' },
                  message: { type: 'string' }
                }
              }
            }
          }
        }
      }
    }
  });