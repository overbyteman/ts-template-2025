import { Elysia } from 'elysia';
import { HealthService } from '../services/health.service';

const healthService = new HealthService();

export const healthRoutes = new Elysia({ prefix: "/health" })
  
  // Basic health check - lightweight, just verifies service is running
  .get("/", async ({ set }) => {
    try {
      const result = await healthService.basicHealthCheck();
      set.status = 200;
      return result;
    } catch (error) {
      set.status = 500;
      return {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        service: 'auth',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }, {
    detail: {
      tags: ['Health'],
      summary: 'Basic health check',
      description: 'Lightweight health check that verifies the service is running',
      responses: {
        200: {
          description: 'Service is healthy',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  status: { type: 'string', enum: ['healthy', 'unhealthy', 'degraded'] },
                  timestamp: { type: 'string', format: 'date-time' },
                  service: { type: 'string' },
                  version: { type: 'string' },
                  uptime: { type: 'number' },
                  environment: { type: 'string' }
                }
              }
            }
          }
        },
        500: {
          description: 'Service is unhealthy'
        }
      }
    }
  })

  // Readiness check - determines if service is ready to accept traffic
  .get("/ready", async ({ set }) => {
    try {
      const result = await healthService.readinessCheck();
      set.status = result.status === 'healthy' ? 200 : 503;
      return result;
    } catch (error) {
      set.status = 503;
      return {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        service: 'auth',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }, {
    detail: {
      tags: ['Health'],
      summary: 'Readiness check',
      description: 'Checks if the service is ready to accept traffic (critical services must be healthy)',
      responses: {
        200: {
          description: 'Service is ready'
        },
        503: {
          description: 'Service is not ready'
        }
      }
    }
  })

  // Liveness check - determines if service is alive
  .get("/live", async ({ set }) => {
    try {
      const result = await healthService.livenessCheck();
      set.status = 200;
      return result;
    } catch (error) {
      set.status = 500;
      return {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        service: 'auth',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }, {
    detail: {
      tags: ['Health'],
      summary: 'Liveness check',
      description: 'Checks if the service is alive (basic process check)',
      responses: {
        200: {
          description: 'Service is alive'
        },
        500: {
          description: 'Service is not alive'
        }
      }
    }
  })

  // Database health check
  .get("/database", async ({ set }) => {
    try {
      const result = await healthService.databaseHealthCheck();
      set.status = result.status === 'healthy' ? 200 : 503;
      return result;
    } catch (error) {
      set.status = 503;
      return {
        status: 'unhealthy',
        provider: 'postgresql',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      };
    }
  }, {
    detail: {
      tags: ['Health'],
      summary: 'Database health check',
      description: 'Checks the health of the PostgreSQL database connection',
      responses: {
        200: {
          description: 'Database is healthy'
        },
        503: {
          description: 'Database is unhealthy'
        }
      }
    }
  })

  // PQC services health check
  .get("/pqc", async ({ set }) => {
    try {
      const result = await healthService.pqcHealthCheck();
      set.status = result.status === 'healthy' ? 200 : (result.status === 'degraded' ? 200 : 503);
      return result;
    } catch (error) {
      set.status = 503;
      return {
        status: 'unhealthy',
        provider: 'pqc',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      };
    }
  }, {
    detail: {
      tags: ['Health'],
      summary: 'PQC services health check',
      description: 'Checks the health of Post-Quantum Cryptography services (password hashing and JWT)',
      responses: {
        200: {
          description: 'PQC services are healthy or degraded'
        },
        503: {
          description: 'PQC services are unhealthy'
        }
      }
    }
  })

  // Performance health check
  .get("/performance", async ({ set }) => {
    try {
      const result = await healthService.performanceHealthCheck();
      set.status = result.status === 'healthy' ? 200 : (result.status === 'degraded' ? 200 : 503);
      return result;
    } catch (error) {
      set.status = 503;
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
      description: 'Checks system performance metrics (memory, CPU, uptime)',
      responses: {
        200: {
          description: 'Performance is healthy or degraded'
        },
        503: {
          description: 'Performance is unhealthy'
        }
      }
    }
  })

  // Observability health check
  .get("/observability", async ({ set }) => {
    try {
      const result = await healthService.observabilityHealthCheck();
      set.status = result.status === 'healthy' ? 200 : 503;
      return result;
    } catch (error) {
      set.status = 503;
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
      summary: 'Observability health check',
      description: 'Checks the health of observability services (logging, tracing, metrics)',
      responses: {
        200: {
          description: 'Observability is healthy'
        },
        503: {
          description: 'Observability is unhealthy'
        }
      }
    }
  })

  // mTLS health check
  .get("/mtls", async ({ set }) => {
    try {
      const result = await healthService.mtlsHealthCheck();
      set.status = 200; // mTLS can be disabled, so always return 200
      return result;
    } catch (error) {
      set.status = 503;
      return {
        status: 'unhealthy',
        provider: 'mtls',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      };
    }
  }, {
    detail: {
      tags: ['Health'],
      summary: 'mTLS health check',
      description: 'Checks the health of mTLS configuration and certificates',
      responses: {
        200: {
          description: 'mTLS status (enabled or disabled)'
        },
        503: {
          description: 'mTLS is unhealthy'
        }
      }
    }
  })

  // Comprehensive health check - all services
  .get("/detailed", async ({ set }) => {
    try {
      const result = await healthService.comprehensiveHealthCheck();
      set.status = result.status === 'healthy' ? 200 : (result.status === 'degraded' ? 200 : 503);
      return result;
    } catch (error) {
      set.status = 503;
      return {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        service: 'auth',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }, {
    detail: {
      tags: ['Health'],
      summary: 'Comprehensive health check',
      description: 'Comprehensive health check of all services and components',
      responses: {
        200: {
          description: 'All services are healthy or degraded'
        },
        503: {
          description: 'Some services are unhealthy'
        }
      }
    }
  });
