import { Elysia } from 'elysia';
import { cors } from '@elysiajs/cors';
import { swagger } from '@elysiajs/swagger';
import { openapi } from '@elysiajs/openapi';
import { authRoutes } from './presentation/routes/auth.routes';
import { auditRoutes } from './presentation/routes/audit.routes';
import { observability } from './presentation/middlewares/observability.middleware';
import { enhancedObservability } from './presentation/middlewares/enhanced-observability.middleware';
import { performance } from './presentation/middlewares/performance.middleware';
import { serverConfig } from './infrastructure/config/server.config';
import { validateEnvConfig } from './infrastructure/config/env.config';
import { openTelemetryService } from './infrastructure/observability/opentelemetry';

// Validate environment configuration on startup
try {
  validateEnvConfig();
} catch (error) {
  console.error('❌ Environment configuration validation failed:', error);
  process.exit(1);
}

const app = new Elysia()
  .use(cors())
  .use(enhancedObservability)
  .use(performance)
  .use(openapi({
    info: {
      title: 'Auth Service API',
      version: '1.0.0',
      description: 'Authentication and authorization service with audit logging'
    },
    tags: [
      { name: 'Auth', description: 'Authentication endpoints' },
      { name: 'Audit', description: 'Audit log endpoints' },
      { name: 'Health', description: 'Health check endpoints' }
    ]
  }))
  .use(swagger({
    path: '/docs',
    info: {
      title: 'Auth Service API',
      version: '1.0.0',
      description: 'Authentication and authorization service with audit logging'
    },
    tags: [
      { name: 'Auth', description: 'Authentication endpoints' },
      { name: 'Audit', description: 'Audit log endpoints' },
      { name: 'Health', description: 'Health check endpoints' }
    ],
    documentation: {
      info: {
        title: 'Auth Service API',
        version: '1.0.0',
        description: 'Authentication and authorization service with audit logging'
      },
      tags: [
        { name: 'Auth', description: 'Authentication endpoints' },
        { name: 'Audit', description: 'Audit log endpoints' },
        { name: 'Health', description: 'Health check endpoints' }
      ]
    }
  }))
  .use(authRoutes)
  .use(auditRoutes)
  .get('/', () => ({
    message: 'Auth Service is running!',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  }), {
    detail: {
      tags: ['Health'],
      summary: 'Service status',
      description: 'Get basic service information and status',
      responses: {
        200: {
          description: 'Service is running',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: { type: 'string' },
                  version: { type: 'string' },
                  timestamp: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  })
  .get('/health', () => ({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'auth'
  }), {
    detail: {
      tags: ['Health'],
      summary: 'Health check',
      description: 'Basic health check endpoint',
      responses: {
        200: {
          description: 'Service is healthy',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  status: { type: 'string', example: 'healthy' },
                  timestamp: { type: 'string', format: 'date-time' },
                  service: { type: 'string', example: 'auth' }
                }
              }
            }
          }
        }
      }
    }
  })
  .get('/health/email', async () => {
    const container = (await import('./infrastructure/container')).container;
    const emailHealth = await container.notificationService.healthCheck();
    return {
      status: emailHealth.status,
      provider: emailHealth.provider,
      details: emailHealth.details,
      timestamp: new Date().toISOString()
    };
  }, {
    detail: {
      tags: ['Health'],
      summary: 'Email service health check',
      description: 'Check the health status of the email notification service',
      responses: {
        200: {
          description: 'Email service health status',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  status: { type: 'string', enum: ['healthy', 'unhealthy'] },
                  provider: { type: 'string', enum: ['smtp', 'sendgrid', 'aws_ses', 'console'] },
                  details: { type: 'string', nullable: true },
                  timestamp: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  })
  .get('/health/audit', async () => {
    const container = (await import('./infrastructure/container')).container;
    try {
      const stats = await container.auditLogger.getStats();
      return {
        status: 'healthy',
        provider: 'database',
        totalLogs: stats.totalLogs,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        provider: 'database',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      };
    }
  }, {
    detail: {
      tags: ['Health'],
      summary: 'Audit service health check',
      description: 'Check the health status of the audit logging service',
      responses: {
        200: {
          description: 'Audit service health status',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  status: { type: 'string', enum: ['healthy', 'unhealthy'] },
                  provider: { type: 'string', example: 'database' },
                  totalLogs: { type: 'number', nullable: true },
                  error: { type: 'string', nullable: true },
                  timestamp: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  })
  .get('/health/observability', async () => {
    try {
      const isReady = openTelemetryService.isReady();
      const traceId = openTelemetryService.getCurrentTraceId();
      const spanId = openTelemetryService.getCurrentSpanId();
      
      return {
        status: isReady ? 'healthy' : 'unhealthy',
        provider: 'opentelemetry',
        traceId,
        spanId,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        provider: 'opentelemetry',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      };
    }
  }, {
    detail: {
      tags: ['Health'],
      summary: 'Observability service health check',
      description: 'Check the health status of the OpenTelemetry observability service',
      responses: {
        200: {
          description: 'Observability service health status',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  status: { type: 'string', enum: ['healthy', 'unhealthy'] },
                  provider: { type: 'string', example: 'opentelemetry' },
                  traceId: { type: 'string', nullable: true },
                  spanId: { type: 'string', nullable: true },
                  error: { type: 'string', nullable: true },
                  timestamp: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  })
  .get('/health/performance', async () => {
    try {
      const memoryUsage = process.memoryUsage();
      const uptime = process.uptime();
      const cpuUsage = process.cpuUsage();
      
      return {
        status: 'healthy',
        provider: 'system',
        memory: {
          rss: Math.round(memoryUsage.rss / 1024 / 1024) + 'MB',
          heapUsed: Math.round(memoryUsage.heapUsed / 1024 / 1024) + 'MB',
          heapTotal: Math.round(memoryUsage.heapTotal / 1024 / 1024) + 'MB',
          external: Math.round(memoryUsage.external / 1024 / 1024) + 'MB',
        },
        uptime: Math.round(uptime) + 's',
        cpu: {
          user: cpuUsage.user,
          system: cpuUsage.system,
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        provider: 'system',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      };
    }
  }, {
    detail: {
      tags: ['Health'],
      summary: 'Performance health check',
      description: 'Check system performance metrics including memory usage, uptime, and CPU usage',
      responses: {
        200: {
          description: 'Performance metrics retrieved successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  status: { type: 'string', enum: ['healthy', 'unhealthy'] },
                  provider: { type: 'string', example: 'system' },
                  memory: {
                    type: 'object',
                    properties: {
                      rss: { type: 'string', example: '45MB' },
                      heapUsed: { type: 'string', example: '23MB' },
                      heapTotal: { type: 'string', example: '32MB' },
                      external: { type: 'string', example: '2MB' }
                    }
                  },
                  uptime: { type: 'string', example: '3600s' },
                  cpu: {
                    type: 'object',
                    properties: {
                      user: { type: 'number' },
                      system: { type: 'number' }
                    }
                  },
                  error: { type: 'string', nullable: true },
                  timestamp: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  })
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
  console.log(`📚 Scalar documentation available at http://localhost:${port}/docs`);
  console.log(`📋 OpenAPI spec available at http://localhost:${port}/docs/json`);
});

export default app;
