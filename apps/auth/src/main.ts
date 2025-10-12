import { Elysia } from 'elysia';
import { cors } from '@elysiajs/cors';
import { swagger } from '@elysiajs/swagger';
import { openapi } from '@elysiajs/openapi';
import { authRoutes } from './presentation/routes/auth.routes';
import { auditRoutes } from './presentation/routes/audit.routes';
import { observability } from './presentation/middlewares/observability.middleware';
import { enhancedObservability } from './presentation/middlewares/enhanced-observability.middleware';
import { performance } from './presentation/middlewares/performance.middleware';
import { mtlsMiddleware, mtlsLoggingMiddleware } from './presentation/middlewares/mtls.middleware';
import { serverConfig } from './infrastructure/config/server.config';
import { validateEnvConfig } from './infrastructure/config/env.config';
import { openTelemetryService } from './infrastructure/observability/opentelemetry';
import { MTLSConfigManager } from './infrastructure/security/mtls.config';
import { PQCConfigManager } from './infrastructure/security/pqc.config';
import { connectDatabase, checkDatabaseHealth } from './infrastructure/database/connection';

// Validate environment configuration on startup
try {
  validateEnvConfig();
} catch (error) {
  console.error('❌ Environment configuration validation failed:', error);
  process.exit(1);
}

// Initialize database connection
async function initializeDatabase() {
  try {
    await connectDatabase();
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  }
}

const app = new Elysia()
  .use(cors())
  .use(enhancedObservability)
  .use(performance)
  .use(mtlsMiddleware)
  .use(mtlsLoggingMiddleware)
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
  .get('/health/detailed', async () => {
    try {
      const container = (await import('./infrastructure/container')).container;
      
      // Check all services
      const [emailHealth, auditHealth, observabilityHealth, performanceHealth, databaseHealth] = await Promise.allSettled([
        container.notificationService.healthCheck(),
        container.auditLogger.getStats().then(stats => ({ status: 'healthy', provider: 'database', totalLogs: stats.totalLogs })),
        Promise.resolve({
          status: openTelemetryService.isReady() ? 'healthy' : 'unhealthy',
          provider: 'opentelemetry',
          traceId: openTelemetryService.getCurrentTraceId(),
          spanId: openTelemetryService.getCurrentSpanId()
        }),
        Promise.resolve({
          status: 'healthy',
          provider: 'system',
          memory: (() => {
            const memoryUsage = process.memoryUsage();
            return {
              rss: Math.round(memoryUsage.rss / 1024 / 1024) + 'MB',
              heapUsed: Math.round(memoryUsage.heapUsed / 1024 / 1024) + 'MB',
              heapTotal: Math.round(memoryUsage.heapTotal / 1024 / 1024) + 'MB',
              external: Math.round(memoryUsage.external / 1024 / 1024) + 'MB'
            };
          })(),
          uptime: Math.round(process.uptime()) + 's',
          cpu: process.cpuUsage()
        }),
        checkDatabaseHealth()
      ]);

      const services = {
        email: emailHealth.status === 'fulfilled' ? emailHealth.value : { status: 'unhealthy', error: emailHealth.reason?.message },
        audit: auditHealth.status === 'fulfilled' ? auditHealth.value : { status: 'unhealthy', error: auditHealth.reason?.message },
        observability: observabilityHealth.status === 'fulfilled' ? observabilityHealth.value : { status: 'unhealthy', error: observabilityHealth.reason?.message },
        performance: performanceHealth.status === 'fulfilled' ? performanceHealth.value : { status: 'unhealthy', error: performanceHealth.reason?.message },
        database: databaseHealth.status === 'fulfilled' ? { status: databaseHealth.value ? 'healthy' : 'unhealthy', provider: 'postgresql' } : { status: 'unhealthy', error: databaseHealth.reason?.message }
      };

      const overallStatus = Object.values(services).every(service => service.status === 'healthy') ? 'healthy' : 'unhealthy';

      return {
        status: overallStatus,
        service: 'auth',
        timestamp: new Date().toISOString(),
        services
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        service: 'auth',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      };
    }
  }, {
    detail: {
      tags: ['Health'],
      summary: 'Detailed health check',
      description: 'Comprehensive health check for all services including email, audit, observability, performance, and database',
      responses: {
        200: {
          description: 'Detailed health status for all services',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  status: { type: 'string', enum: ['healthy', 'unhealthy'] },
                  service: { type: 'string', example: 'auth' },
                  timestamp: { type: 'string', format: 'date-time' },
                  services: {
                    type: 'object',
                    properties: {
                      email: { type: 'object' },
                      audit: { type: 'object' },
                      observability: { type: 'object' },
                      performance: { type: 'object' },
                      database: { type: 'object' }
                    }
                  }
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
const httpsPort = parseInt(process.env.HTTPS_PORT || '3443');

// Initialize mTLS and PQC configurations
const mtlsConfig = MTLSConfigManager.getInstance();
const pqcConfig = PQCConfigManager.getInstance();

// Log security configuration
console.log('🔐 Security Configuration:');
console.log(`   mTLS: ${mtlsConfig.isEnabled() ? '✅ Enabled' : '❌ Disabled'}`);
console.log(`   PQC: ${pqcConfig.isEnabled() ? '✅ Enabled' : '❌ Disabled'}`);
if (pqcConfig.isEnabled()) {
  console.log(`   PQC Hybrid Mode: ${pqcConfig.isHybridMode() ? '✅ Enabled' : '❌ Disabled'}`);
  console.log(`   Supported PQC Ciphers: ${pqcConfig.getSupportedCiphers().length}`);
}

// Prevent multiple server starts using global variable
declare global {
  var __AUTH_SERVER_STARTED__: boolean | undefined;
}

if (!globalThis.__AUTH_SERVER_STARTED__) {
  globalThis.__AUTH_SERVER_STARTED__ = false;
}

let serverInstance: any = null;

// Start server with mTLS configuration
async function startServer() {
  if (globalThis.__AUTH_SERVER_STARTED__) {
    console.log('⚠️ Server already started, skipping...');
    return;
  }
  
  globalThis.__AUTH_SERVER_STARTED__ = true;
  
  try {
    await initializeDatabase();
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    // Don't exit in development mode, just log the error
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
  
  // Start HTTP server (always)
  const httpServer = app.listen({ port }, () => {
    console.log(`🚀 Auth Service HTTP running on port ${port}`);
    console.log(`📚 Scalar documentation available at http://localhost:${port}/docs`);
    console.log(`📋 OpenAPI spec available at http://localhost:${port}/docs/json`);
  });
  
  // Start HTTPS server with mTLS (if enabled)
  if (mtlsConfig.isEnabled()) {
    const httpsServerOptions = {
      port: httpsPort,
      fetch: app.fetch,
      tls: mtlsConfig.getTlsOptions(),
    };
    
    const httpsServer = Bun.serve(httpsServerOptions);
    
    console.log(`🔐 Auth Service HTTPS with mTLS running on port ${httpsPort}`);
    console.log(`📚 Scalar documentation available at https://localhost:${httpsPort}/docs`);
    console.log(`📋 OpenAPI spec available at https://localhost:${httpsPort}/docs/json`);
    console.log(`🔐 mTLS enabled - Client certificates required`);
    console.log(`🌐 HTTP/2 enabled with fallback to HTTP/1.1`);
    console.log(`🔐 Server certificate: apps/auth/certs/server-cert.pem`);
    console.log(`🔐 CA certificate: apps/auth/certs/ca-cert.pem`);
    
    serverInstance = { http: httpServer, https: httpsServer };
  } else {
    serverInstance = { http: httpServer, https: null };
  }
}

// Only start server if not in test environment and not already started
if (process.env.NODE_ENV !== 'test' && !globalThis.__AUTH_SERVER_STARTED__) {
  startServer().catch((error) => {
    console.error('❌ Failed to start server:', error);
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  });
}

// Export app for testing and hot reload
export default app;

// Prevent hot reload from restarting the server
if (import.meta.hot) {
  import.meta.hot.accept(() => {
    console.log('🔄 Hot reload detected, but server will not restart');
  });
}
