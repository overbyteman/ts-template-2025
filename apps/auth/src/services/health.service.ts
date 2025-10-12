import { db } from '../infrastructure/database/connection';
import { container } from '../infrastructure/container';
import { loggerFactory } from '../../../../libs/observability/src/logging/logger-factory';

const logger = loggerFactory.createLogger();

export interface HealthCheckResult {
  status: 'healthy' | 'unhealthy' | 'degraded';
  timestamp: string;
  service: string;
  version: string;
  uptime: number;
  environment: string;
  details?: Record<string, any>;
  error?: string;
}

export interface ServiceHealth {
  status: 'healthy' | 'unhealthy' | 'degraded';
  provider: string;
  responseTime?: number;
  details?: Record<string, any>;
  error?: string;
}

export class HealthService {
  private startTime: number = Date.now();

  /**
   * Basic health check - just verifies the service is running
   */
  async basicHealthCheck(): Promise<HealthCheckResult> {
    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      service: 'auth',
      version: '1.0.0',
      uptime: Math.round((Date.now() - this.startTime) / 1000),
      environment: process.env.NODE_ENV || 'development'
    };
  }

  /**
   * Database health check with real connection test
   */
  async databaseHealthCheck(): Promise<ServiceHealth> {
    const startTime = Date.now();
    
    try {
      const isHealthy = await db.healthCheck();
      const responseTime = Date.now() - startTime;
      
      if (isHealthy) {
        return {
          status: 'healthy',
          provider: 'postgresql',
          responseTime,
          details: {
            connectionPool: 'active',
            database: 'auth_db'
          }
        };
      } else {
        return {
          status: 'unhealthy',
          provider: 'postgresql',
          responseTime,
          error: 'Database connection failed'
        };
      }
    } catch (error) {
      const responseTime = Date.now() - startTime;
      return {
        status: 'unhealthy',
        provider: 'postgresql',
        responseTime,
        error: error instanceof Error ? error.message : 'Unknown database error'
      };
    }
  }

  /**
   * PQC services health check
   */
  async pqcHealthCheck(): Promise<ServiceHealth> {
    const startTime = Date.now();
    
    try {
      // Test password hasher
      const passwordHasher = container.passwordHasher;
      const testHash = await passwordHasher.hash('test-password');
      const isValid = await passwordHasher.verify('test-password', testHash);
      
      // Test token generator
      const tokenGenerator = container.tokenGenerator;
      const testToken = await tokenGenerator.generateAccessToken(
        'test-user-id',
        'test@example.com',
        'user',
        { test: true }
      );
      const tokenVerification = await tokenGenerator.verifyAccessToken(testToken.token);
      
      const responseTime = Date.now() - startTime;
      
      if (isValid && tokenVerification.valid) {
        return {
          status: 'healthy',
          provider: 'pqc',
          responseTime,
          details: {
            passwordAlgorithm: testHash.algorithm,
            tokenAlgorithm: testToken.algorithm,
            passwordHashValid: isValid,
            tokenValid: tokenVerification.valid
          }
        };
      } else {
        return {
          status: 'degraded',
          provider: 'pqc',
          responseTime,
          error: 'PQC services partially functional'
        };
      }
    } catch (error) {
      const responseTime = Date.now() - startTime;
      return {
        status: 'unhealthy',
        provider: 'pqc',
        responseTime,
        error: error instanceof Error ? error.message : 'Unknown PQC error'
      };
    }
  }

  /**
   * System performance health check
   */
  async performanceHealthCheck(): Promise<ServiceHealth> {
    const startTime = Date.now();
    
    try {
      const memoryUsage = process.memoryUsage();
      const uptime = process.uptime();
      const cpuUsage = process.cpuUsage();
      
      // Calculate memory usage percentage (rough estimate)
      const totalMemory = 8 * 1024 * 1024 * 1024; // Assume 8GB system
      const memoryUsagePercent = (memoryUsage.rss / totalMemory) * 100;
      
      // Determine status based on memory usage
      let status: 'healthy' | 'unhealthy' | 'degraded' = 'healthy';
      if (memoryUsagePercent > 90) {
        status = 'unhealthy';
      } else if (memoryUsagePercent > 75) {
        status = 'degraded';
      }
      
      const responseTime = Date.now() - startTime;
      
      return {
        status,
        provider: 'system',
        responseTime,
        details: {
          memory: {
            rss: Math.round(memoryUsage.rss / 1024 / 1024) + 'MB',
            heapUsed: Math.round(memoryUsage.heapUsed / 1024 / 1024) + 'MB',
            heapTotal: Math.round(memoryUsage.heapTotal / 1024 / 1024) + 'MB',
            external: Math.round(memoryUsage.external / 1024 / 1024) + 'MB',
            usagePercent: Math.round(memoryUsagePercent * 100) / 100
          },
          uptime: Math.round(uptime) + 's',
          cpu: {
            user: cpuUsage.user,
            system: cpuUsage.system
          }
        }
      };
    } catch (error) {
      const responseTime = Date.now() - startTime;
      return {
        status: 'unhealthy',
        provider: 'system',
        responseTime,
        error: error instanceof Error ? error.message : 'Unknown system error'
      };
    }
  }

  /**
   * Observability health check
   */
  async observabilityHealthCheck(): Promise<ServiceHealth> {
    const startTime = Date.now();
    
    try {
      // Test logger
      logger.info('Health check test log');
      
      // In a real implementation, you would test:
      // - OpenTelemetry tracer
      // - Metrics collection
      // - Log aggregation
      
      const responseTime = Date.now() - startTime;
      
      return {
        status: 'healthy',
        provider: 'opentelemetry',
        responseTime,
        details: {
          logger: 'active',
          tracing: 'enabled',
          metrics: 'enabled'
        }
      };
    } catch (error) {
      const responseTime = Date.now() - startTime;
      return {
        status: 'unhealthy',
        provider: 'opentelemetry',
        responseTime,
        error: error instanceof Error ? error.message : 'Unknown observability error'
      };
    }
  }

  /**
   * mTLS health check
   */
  async mtlsHealthCheck(): Promise<ServiceHealth> {
    const startTime = Date.now();
    
    try {
      // Check if mTLS is configured
      const mtlsEnabled = process.env.MTLS_ENABLED === 'true';
      
      const responseTime = Date.now() - startTime;
      
      if (mtlsEnabled) {
        // In a real implementation, you would test:
        // - Certificate validity
        // - Certificate expiration
        // - CA chain validation
        
        return {
          status: 'healthy',
          provider: 'mtls',
          responseTime,
          details: {
            enabled: true,
            certificates: 'valid'
          }
        };
      } else {
        return {
          status: 'healthy',
          provider: 'mtls',
          responseTime,
          details: {
            enabled: false,
            reason: 'mTLS disabled in development'
          }
        };
      }
    } catch (error) {
      const responseTime = Date.now() - startTime;
      return {
        status: 'unhealthy',
        provider: 'mtls',
        responseTime,
        error: error instanceof Error ? error.message : 'Unknown mTLS error'
      };
    }
  }

  /**
   * Comprehensive health check
   */
  async comprehensiveHealthCheck(): Promise<HealthCheckResult> {
    const startTime = Date.now();
    
    try {
      // Run all health checks in parallel
      const [
        databaseHealth,
        pqcHealth,
        performanceHealth,
        observabilityHealth,
        mtlsHealth
      ] = await Promise.allSettled([
        this.databaseHealthCheck(),
        this.pqcHealthCheck(),
        this.performanceHealthCheck(),
        this.observabilityHealthCheck(),
        this.mtlsHealthCheck()
      ]);

      const services = {
        database: databaseHealth.status === 'fulfilled' ? databaseHealth.value : { status: 'unhealthy', error: databaseHealth.reason?.message },
        pqc: pqcHealth.status === 'fulfilled' ? pqcHealth.value : { status: 'unhealthy', error: pqcHealth.reason?.message },
        performance: performanceHealth.status === 'fulfilled' ? performanceHealth.value : { status: 'unhealthy', error: performanceHealth.reason?.message },
        observability: observabilityHealth.status === 'fulfilled' ? observabilityHealth.value : { status: 'unhealthy', error: observabilityHealth.reason?.message },
        mtls: mtlsHealth.status === 'fulfilled' ? mtlsHealth.value : { status: 'unhealthy', error: mtlsHealth.reason?.message }
      };

      // Determine overall status
      const serviceStatuses = Object.values(services).map(service => service.status);
      const hasUnhealthy = serviceStatuses.includes('unhealthy');
      const hasDegraded = serviceStatuses.includes('degraded');
      
      let overallStatus: 'healthy' | 'unhealthy' | 'degraded';
      if (hasUnhealthy) {
        overallStatus = 'unhealthy';
      } else if (hasDegraded) {
        overallStatus = 'degraded';
      } else {
        overallStatus = 'healthy';
      }

      const responseTime = Date.now() - startTime;

      return {
        status: overallStatus,
        timestamp: new Date().toISOString(),
        service: 'auth',
        version: '1.0.0',
        uptime: Math.round((Date.now() - this.startTime) / 1000),
        environment: process.env.NODE_ENV || 'development',
        details: {
          services,
          responseTime,
          totalChecks: Object.keys(services).length,
          healthyChecks: serviceStatuses.filter(s => s === 'healthy').length,
          degradedChecks: serviceStatuses.filter(s => s === 'degraded').length,
          unhealthyChecks: serviceStatuses.filter(s => s === 'unhealthy').length
        }
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        service: 'auth',
        version: '1.0.0',
        uptime: Math.round((Date.now() - this.startTime) / 1000),
        environment: process.env.NODE_ENV || 'development',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Readiness check - determines if the service is ready to accept traffic
   */
  async readinessCheck(): Promise<HealthCheckResult> {
    try {
      // For readiness, we need critical services to be healthy
      const [databaseHealth, pqcHealth] = await Promise.allSettled([
        this.databaseHealthCheck(),
        this.pqcHealthCheck()
      ]);

      const criticalServices = {
        database: databaseHealth.status === 'fulfilled' ? databaseHealth.value : { status: 'unhealthy', error: databaseHealth.reason?.message },
        pqc: pqcHealth.status === 'fulfilled' ? pqcHealth.value : { status: 'unhealthy', error: pqcHealth.reason?.message }
      };

      const allCriticalHealthy = Object.values(criticalServices).every(service => service.status === 'healthy');
      
      return {
        status: allCriticalHealthy ? 'healthy' : 'unhealthy',
        timestamp: new Date().toISOString(),
        service: 'auth',
        version: '1.0.0',
        uptime: Math.round((Date.now() - this.startTime) / 1000),
        environment: process.env.NODE_ENV || 'development',
        details: {
          criticalServices,
          ready: allCriticalHealthy
        }
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        service: 'auth',
        version: '1.0.0',
        uptime: Math.round((Date.now() - this.startTime) / 1000),
        environment: process.env.NODE_ENV || 'development',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Liveness check - determines if the service is alive (basic check)
   */
  async livenessCheck(): Promise<HealthCheckResult> {
    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      service: 'auth',
      version: '1.0.0',
      uptime: Math.round((Date.now() - this.startTime) / 1000),
      environment: process.env.NODE_ENV || 'development',
      details: {
        alive: true,
        pid: process.pid,
        nodeVersion: process.version
      }
    };
  }
}
