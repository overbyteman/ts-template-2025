import { Elysia } from 'elysia';
import { cors } from '@elysiajs/cors';
import { swagger } from '@elysiajs/swagger';
import { authRoutes } from './presentation/routes/auth.routes';
import { serverConfig } from './infrastructure/config/server.config';

const app = new Elysia()
  .use(cors())
  .use(swagger({
    documentation: {
      info: {
        title: 'Auth Service API',
        version: '1.0.0',
        description: 'Authentication and authorization service'
      },
      tags: [
        { name: 'Auth', description: 'Authentication endpoints' }
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
            description: 'JWT Authorization header using the Bearer scheme. Example: "Authorization: Bearer {token}"'
          }
        },
        schemas: {
          RegisterUserRequest: {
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
          },
          LoginUserRequest: {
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
          },
          RefreshTokenRequest: {
            type: 'object',
            required: ['refreshToken'],
            properties: {
              refreshToken: {
                type: 'string',
                example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                description: 'Refresh token'
              }
            }
          },
          LogoutUserRequest: {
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
          },
          User: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
                format: 'uuid',
                example: '123e4567-e89b-12d3-a456-426614174000',
                description: 'User unique identifier'
              },
              email: {
                type: 'string',
                format: 'email',
                example: 'user@example.com',
                description: 'User email address'
              },
              name: {
                type: 'string',
                example: 'John Doe',
                description: 'User full name'
              },
              role: {
                type: 'string',
                enum: ['admin', 'user'],
                example: 'user',
                description: 'User role'
              },
              isEmailVerified: {
                type: 'boolean',
                example: false,
                description: 'Email verification status'
              },
              createdAt: {
                type: 'string',
                format: 'date-time',
                example: '2025-10-11T21:11:50.000Z',
                description: 'User creation timestamp'
              },
              updatedAt: {
                type: 'string',
                format: 'date-time',
                example: '2025-10-11T21:11:53.000Z',
                description: 'User last update timestamp'
              },
              lastLoginAt: {
                type: 'string',
                format: 'date-time',
                example: '2025-10-11T21:11:53.000Z',
                description: 'User last login timestamp'
              }
            }
          },
          LoginResponse: {
            type: 'object',
            properties: {
              user: {
                $ref: '#/components/schemas/User'
              },
              accessToken: {
                type: 'string',
                example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                description: 'JWT access token'
              },
              refreshToken: {
                type: 'string',
                example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                description: 'JWT refresh token'
              }
            }
          },
          RefreshTokenResponse: {
            type: 'object',
            properties: {
              accessToken: {
                type: 'string',
                example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                description: 'New JWT access token'
              },
              refreshToken: {
                type: 'string',
                example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
                description: 'New JWT refresh token'
              }
            }
          },
          ApiResponse: {
            type: 'object',
            properties: {
              success: {
                type: 'boolean',
                example: true,
                description: 'Request success status'
              },
              data: {
                type: 'object',
                description: 'Response data'
              },
              message: {
                type: 'string',
                example: 'Operation successful',
                description: 'Response message'
              }
            }
          },
          ErrorResponse: {
            type: 'object',
            properties: {
              success: {
                type: 'boolean',
                example: false,
                description: 'Request success status'
              },
              error: {
                type: 'string',
                example: 'Invalid credentials',
                description: 'Error message'
              },
              message: {
                type: 'string',
                example: 'Authentication failed',
                description: 'Error description'
              },
              statusCode: {
                type: 'integer',
                example: 401,
                description: 'HTTP status code'
              }
            }
          }
        }
      }
    }
  }))
  .use(authRoutes)
  .get('/', () => ({
    message: 'Auth Service is running!',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  }))
  .get('/health', () => ({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'auth'
  }))
  .get('/openapi.json', () => ({
    openapi: '3.0.0',
    info: {
      title: 'Auth Service API',
      version: '1.0.0',
      description: 'Authentication and authorization service'
    },
    servers: [
      {
        url: `http://localhost:${serverConfig.port}`,
        description: 'Development server'
      }
    ],
    tags: [
      { name: 'Auth', description: 'Authentication endpoints' }
    ],
    paths: {
      '/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Register a new user',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    email: { type: 'string', format: 'email' },
                    password: { type: 'string', minLength: 6 },
                    name: { type: 'string', minLength: 2 },
                    role: { type: 'string', enum: ['admin', 'user'] }
                  },
                  required: ['email', 'password', 'name']
                }
              }
            }
          },
          responses: {
            '201': {
              description: 'User created successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      data: { type: 'object' },
                      message: { type: 'string' }
                    }
                  }
                }
              }
            }
          }
        }
      },
      '/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Login user',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    email: { type: 'string', format: 'email' },
                    password: { type: 'string' }
                  },
                  required: ['email', 'password']
                }
              }
            }
          },
          responses: {
            '200': {
              description: 'Login successful',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      success: { type: 'boolean' },
                      data: {
                        type: 'object',
                        properties: {
                          user: { type: 'object' },
                          accessToken: { type: 'string' },
                          refreshToken: { type: 'string' }
                        }
                      },
                      message: { type: 'string' }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }))
  .onError(({ error, set }) => {
    console.error('Error:', error);
    set.status = 500;
    return {
      success: false,
      error: 'Internal Server Error',
      message: error.message
    };
  });

const port = serverConfig.port;

app.listen(port, () => {
  console.log(`🚀 Auth Service running on port ${port}`);
  console.log(`📚 Swagger documentation available at http://localhost:${port}/swagger`);
  console.log(`📋 OpenAPI spec available at http://localhost:${port}/openapi.json`);
});

export default app;
