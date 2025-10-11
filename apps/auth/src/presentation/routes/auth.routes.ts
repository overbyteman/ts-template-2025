import { Elysia } from "elysia";
import { ResponseUtil } from '@shared/utils/response.util';
import { container } from '../../infrastructure/container';
import { validationMiddleware } from '../middlewares/validation.middleware';
import { rateLimitMiddleware } from '../middlewares/rate-limit.middleware';

export const authRoutes = new Elysia({ prefix: "/auth" })
  .use(rateLimitMiddleware(10, 15 * 60 * 1000)) // 10 requests per 15 minutes
  .post("/register", async ({ body, set }) => {
    try {
      const authHandler = container.authHandler;
      const user = await authHandler.registerUser.execute(body as any);
      
      const response = ResponseUtil.success(
        { user },
        "User created successfully"
      );
      
      set.status = 201;
      return response;
    } catch (error) {
      const response = ResponseUtil.error(
        error instanceof Error ? error.message : "Registration failed",
        "Failed to register user",
        400
      );
      
      set.status = 400;
      return response;
    }
  }, {
    detail: {
      tags: ['Auth'],
      summary: 'Register a new user',
      description: 'Create a new user account with email, password, and name',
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
                  example: 'user@example.com',
                  description: 'User email address'
                },
                password: {
                  type: 'string',
                  minLength: 6,
                  example: 'password123',
                  description: 'User password (minimum 6 characters)'
                },
                name: {
                  type: 'string',
                  minLength: 2,
                  example: 'John Doe',
                  description: 'User full name'
                },
                role: {
                  type: 'string',
                  enum: ['admin', 'user'],
                  default: 'user',
                  example: 'user',
                  description: 'User role'
                }
              }
            }
          }
        }
      },
      responses: {
        201: {
          description: 'User created successfully',
          content: {
            'application/json': {
              schema: {
                allOf: [
                  { $ref: '#/components/schemas/ApiResponse' },
                  {
                    type: 'object',
                    properties: {
                      data: {
                        type: 'object',
                        properties: {
                          user: { $ref: '#/components/schemas/User' }
                        }
                      }
                    }
                  }
                ]
              }
            }
          }
        },
        400: {
          description: 'Bad request - validation failed',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' }
            }
          }
        }
      }
    }
  })
  .post("/login", async ({ body, set }) => {
    try {
      const authHandler = container.authHandler;
      const loginResult = await authHandler.loginUser.execute(body as any);
      
      const response = ResponseUtil.success(
        loginResult,
        "Login successful"
      );
      
      set.status = 200;
      return response;
    } catch (error) {
      const response = ResponseUtil.error(
        error instanceof Error ? error.message : "Login failed",
        "Invalid credentials",
        401
      );
      
      set.status = 401;
      return response;
    }
  }, {
    detail: {
      tags: ['Auth'],
      summary: 'Login user',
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
                  example: 'user@example.com',
                  description: 'User email address'
                },
                password: {
                  type: 'string',
                  example: 'password123',
                  description: 'User password'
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
                allOf: [
                  { $ref: '#/components/schemas/ApiResponse' },
                  {
                    type: 'object',
                    properties: {
                      data: { $ref: '#/components/schemas/LoginResponse' }
                    }
                  }
                ]
              }
            }
          }
        },
        401: {
          description: 'Unauthorized - invalid credentials',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' }
            }
          }
        }
      }
    }
  })
  .post("/refresh", async ({ body, set }) => {
    try {
      const authHandler = container.authHandler;
      const refreshResult = await authHandler.refreshToken.execute(body as any);
      
      const response = ResponseUtil.success(
        refreshResult,
        "Token refreshed successfully"
      );
      
      set.status = 200;
      return response;
    } catch (error) {
      const response = ResponseUtil.error(
        error instanceof Error ? error.message : "Token refresh failed",
        "Invalid refresh token",
        401
      );
      
      set.status = 401;
      return response;
    }
  }, {
    detail: {
      tags: ['Auth'],
      summary: 'Refresh access token',
      description: 'Generate new access token using refresh token',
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
                  example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                  description: 'Refresh token'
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
                allOf: [
                  { $ref: '#/components/schemas/ApiResponse' },
                  {
                    type: 'object',
                    properties: {
                      data: { $ref: '#/components/schemas/RefreshTokenResponse' }
                    }
                  }
                ]
              }
            }
          }
        },
        401: {
          description: 'Unauthorized - invalid refresh token',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' }
            }
          }
        }
      }
    }
  })
  .post("/logout", async ({ body, set }) => {
    try {
      const authHandler = container.authHandler;
      await authHandler.logoutUser.execute(body as any);
      
      const response = ResponseUtil.success(
        { message: "Logout successful" },
        "User logged out successfully"
      );
      
      set.status = 200;
      return response;
    } catch (error) {
      const response = ResponseUtil.error(
        error instanceof Error ? error.message : "Logout failed",
        "Failed to logout user",
        400
      );
      
      set.status = 400;
      return response;
    }
  }, {
    detail: {
      tags: ['Auth'],
      summary: 'Logout user',
      description: 'Logout user and optionally revoke refresh token',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['userId'],
              properties: {
                userId: {
                  type: 'string',
                  format: 'uuid',
                  example: '123e4567-e89b-12d3-a456-426614174000',
                  description: 'User ID'
                },
                refreshToken: {
                  type: 'string',
                  example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                  description: 'Refresh token to revoke (optional)'
                }
              }
            }
          }
        }
      },
      responses: {
        200: {
          description: 'Logout successful',
          content: {
            'application/json': {
              schema: {
                allOf: [
                  { $ref: '#/components/schemas/ApiResponse' },
                  {
                    type: 'object',
                    properties: {
                      data: {
                        type: 'object',
                        properties: {
                          message: { type: 'string', example: 'Logout successful' }
                        }
                      }
                    }
                  }
                ]
              }
            }
          }
        },
        400: {
          description: 'Bad request',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' }
            }
          }
        }
      }
    }
  })
  .get("/me", async ({ headers, set }) => {
    try {
      const authHeader = headers.authorization;
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        const response = ResponseUtil.unauthorized('Missing or invalid authorization header');
        set.status = 401;
        return response;
      }

      const token = authHeader.substring(7);
      const authHandler = container.authHandler;
      const user = await authHandler.getCurrentUser.execute(token);

      const response = ResponseUtil.success(
        { user },
        "User information retrieved successfully"
      );
      
      set.status = 200;
      return response;
    } catch (error) {
      const response = ResponseUtil.unauthorized(
        error instanceof Error ? error.message : "Unauthorized"
      );
      
      set.status = 401;
      return response;
    }
  }, {
    detail: {
      tags: ['Auth'],
      summary: 'Get current user',
      description: 'Get current user information using access token',
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: 'User information retrieved successfully',
          content: {
            'application/json': {
              schema: {
                allOf: [
                  { $ref: '#/components/schemas/ApiResponse' },
                  {
                    type: 'object',
                    properties: {
                      data: {
                        type: 'object',
                        properties: {
                          user: { $ref: '#/components/schemas/User' }
                        }
                      }
                    }
                  }
                ]
              }
            }
          }
        },
        401: {
          description: 'Unauthorized - invalid or missing token',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' }
            }
          }
        }
      }
    }
  });
