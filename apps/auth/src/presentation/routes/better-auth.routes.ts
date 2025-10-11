import { Elysia } from "elysia";
import { ResponseUtil } from '@shared/utils/response.util';
import { container } from '../../infrastructure/container';
import { BetterAuthService } from '../../infrastructure/auth/better-auth-service';
import { BetterAuthRepository } from '../../infrastructure/repositories/better-auth-repository';
import { validationMiddleware } from '../middlewares/validation.middleware';

export const authRoutes = new Elysia({ prefix: "/auth" })
  
  // Sign Up
  .post("/signup", async ({ body, set }) => {
    try {
      const betterAuthRepository = new BetterAuthRepository();
      const betterAuthService = new BetterAuthService(
        betterAuthRepository,
        container.passwordHasher,
        container.tokenGenerator,
        container.auditLogger
      );
      
      const result = await betterAuthService.signUp(body as any);
      
      const response = ResponseUtil.success(
        {
          user: {
            id: result.user.id,
            email: result.user.email,
            name: result.user.name,
            role: result.user.role,
            isEmailVerified: result.user.isEmailVerified,
            lastLoginAt: result.user.lastLoginAt,
            createdAt: result.user.createdAt,
            updatedAt: result.user.updatedAt,
          },
          session: result.session,
        },
        "User registered successfully"
      );
      
      set.status = 201;
      return response;
    } catch (error) {
      set.status = 400;
      return ResponseUtil.error(
        error instanceof Error ? error.message : "Registration failed",
        "REGISTRATION_ERROR"
      );
    }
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
              required: ['email', 'password'],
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
                      session: {
                        type: 'object',
                        properties: {
                          id: { type: 'string', format: 'uuid' },
                          token: { type: 'string' },
                          expiresAt: { type: 'string', format: 'date-time' }
                        }
                      }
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
                  code: { type: 'string' }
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
    try {
      const betterAuthRepository = new BetterAuthRepository();
      const betterAuthService = new BetterAuthService(
        betterAuthRepository,
        container.passwordHasher,
        container.tokenGenerator,
        container.auditLogger
      );
      
      const result = await betterAuthService.signIn(body as any);
      
      const response = ResponseUtil.success(
        {
          user: {
            id: result.user.id,
            email: result.user.email,
            name: result.user.name,
            role: result.user.role,
            isEmailVerified: result.user.isEmailVerified,
            lastLoginAt: result.user.lastLoginAt,
            createdAt: result.user.createdAt,
            updatedAt: result.user.updatedAt,
          },
          session: result.session,
        },
        "Login successful"
      );
      
      return response;
    } catch (error) {
      set.status = 401;
      return ResponseUtil.error(
        error instanceof Error ? error.message : "Login failed",
        "LOGIN_ERROR"
      );
    }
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
                      session: {
                        type: 'object',
                        properties: {
                          id: { type: 'string', format: 'uuid' },
                          token: { type: 'string' },
                          expiresAt: { type: 'string', format: 'date-time' }
                        }
                      }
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
                  code: { type: 'string' }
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
    try {
      const authHeader = headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        set.status = 401;
        return ResponseUtil.error("Authorization header required", "UNAUTHORIZED");
      }
      
      const sessionToken = authHeader.substring(7);
      const betterAuthRepository = new BetterAuthRepository();
      const betterAuthService = new BetterAuthService(
        betterAuthRepository,
        container.passwordHasher,
        container.tokenGenerator,
        container.auditLogger
      );
      
      await betterAuthService.signOut(sessionToken);
      
      return ResponseUtil.success(null, "Logout successful");
    } catch (error) {
      set.status = 400;
      return ResponseUtil.error(
        error instanceof Error ? error.message : "Logout failed",
        "LOGOUT_ERROR"
      );
    }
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
                  data: { type: 'null' },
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
                  code: { type: 'string' }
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
    try {
      const betterAuthRepository = new BetterAuthRepository();
      const betterAuthService = new BetterAuthService(
        betterAuthRepository,
        container.passwordHasher,
        container.tokenGenerator,
        container.auditLogger
      );
      
      const result = await betterAuthService.refreshSession((body as any).refreshToken);
      
      return ResponseUtil.success(
        {
          user: {
            id: result.user.id,
            email: result.user.email,
            name: result.user.name,
            role: result.user.role,
            isEmailVerified: result.user.isEmailVerified,
            lastLoginAt: result.user.lastLoginAt,
            createdAt: result.user.createdAt,
            updatedAt: result.user.updatedAt,
          },
          session: result.session,
        },
        "Token refreshed successfully"
      );
    } catch (error) {
      set.status = 401;
      return ResponseUtil.error(
        error instanceof Error ? error.message : "Token refresh failed",
        "REFRESH_ERROR"
      );
    }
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
                      session: {
                        type: 'object',
                        properties: {
                          id: { type: 'string', format: 'uuid' },
                          token: { type: 'string' },
                          expiresAt: { type: 'string', format: 'date-time' }
                        }
                      }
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
                  code: { type: 'string' }
                }
              }
            }
          }
        }
      }
    }
  })
  
  // Get Session
  .get("/session", async ({ headers, set }) => {
    try {
      const authHeader = headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        set.status = 401;
        return ResponseUtil.error("Authorization header required", "UNAUTHORIZED");
      }
      
      const sessionToken = authHeader.substring(7);
      const betterAuthRepository = new BetterAuthRepository();
      const betterAuthService = new BetterAuthService(
        betterAuthRepository,
        container.passwordHasher,
        container.tokenGenerator,
        container.auditLogger
      );
      
      const result = await betterAuthService.getSession(sessionToken);
      if (!result) {
        set.status = 401;
        return ResponseUtil.error("Invalid or expired session", "INVALID_SESSION");
      }
      
      return ResponseUtil.success(
        {
          user: {
            id: result.user.id,
            email: result.user.email,
            name: result.user.name,
            role: result.user.role,
            isEmailVerified: result.user.isEmailVerified,
            lastLoginAt: result.user.lastLoginAt,
            createdAt: result.user.createdAt,
            updatedAt: result.user.updatedAt,
          },
          session: result.session,
        },
        "Session retrieved successfully"
      );
    } catch (error) {
      set.status = 401;
      return ResponseUtil.error(
        error instanceof Error ? error.message : "Session retrieval failed",
        "SESSION_ERROR"
      );
    }
  }, {
    detail: {
      tags: ['Auth'],
      summary: 'Get session',
      description: 'Get current user session information',
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: 'Session retrieved successfully',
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
                      session: {
                        type: 'object',
                        properties: {
                          id: { type: 'string', format: 'uuid' },
                          token: { type: 'string' },
                          expiresAt: { type: 'string', format: 'date-time' }
                        }
                      }
                    }
                  },
                  message: { type: 'string', example: 'Session retrieved successfully' }
                }
              }
            }
          }
        },
        401: {
          description: 'Invalid or expired session',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: false },
                  error: { type: 'string' },
                  code: { type: 'string' }
                }
              }
            }
          }
        }
      }
    }
  });
