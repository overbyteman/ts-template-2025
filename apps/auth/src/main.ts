// MUST be first - loads environment variables
import './load-env';

import { Elysia } from 'elysia';
import { cors } from '@elysiajs/cors';
import { loggerFactory } from '../../../libs/observability/src/logging/logger-factory';
import { authRoutes } from './routes/auth.routes';
import { healthRoutes } from './routes/health.routes';
import { enhancedObservability } from './middleware/enhanced-observability.middleware';
import { performance } from './middleware/performance.middleware';
import { mtlsMiddleware, mtlsLoggingMiddleware } from './middleware/mtls.middleware';
// Configurações movidas para shared ou removidas
const serverConfig = {
  port: parseInt(process.env.PORT || '3333')
};

const logger = loggerFactory.createLogger();
import { MTLSConfigManager } from '@shared/security/mtls.config';
import { PQCConfigManager } from '@shared/security/pqc.config';
import { connectDatabase, checkDatabaseHealth } from './infrastructure/database/connection';

// Environment validation removed - using simple config

// Initialize database connection
async function initializeDatabase() {
  try {
    await connectDatabase();
  } catch (error) {
    logger.error('Database initialization failed', error as Error);
    process.exit(1);
  }
}

const app = new Elysia()
  .use(cors({
    origin: ['http://localhost:3001', 'http://localhost:3000', 'http://localhost:3333'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  }))
  .use(enhancedObservability)
  .use(performance)
  .use(mtlsMiddleware)
  .use(mtlsLoggingMiddleware)
  .use(authRoutes)
  .use(healthRoutes)
  .get('/', () => ({
    message: 'Auth Service is running!',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    endpoints: {
      health: '/health',
      auth: '/auth',
      docs: '/docs'
    }
  }))
  .onError(({ error, set }) => {
    logger.error('Error:', error as Error);
    set.status = 500;
    return {
      success: false,
      error: 'Internal Server Error',
      message: error instanceof Error ? error.message : String(error)
    };
  });

const port = serverConfig.port;
const httpsPort = parseInt(process.env.HTTPS_PORT || '3443');

// Initialize mTLS and PQC configurations
const mtlsConfig = MTLSConfigManager.getInstance();
const pqcConfig = PQCConfigManager.getInstance();

// Log security configuration
logger.info('Security Configuration', {
  mTLS: mtlsConfig.isEnabled(),
  PQC: pqcConfig.isEnabled(),
  PQC_Hybrid_Mode: pqcConfig.isEnabled() ? pqcConfig.isHybridMode() : false,
  PQC_Ciphers_Count: pqcConfig.isEnabled() ? pqcConfig.getSupportedCiphers().length : 0
});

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
    logger.warn('Server already started, skipping...');
    return;
  }
  
  globalThis.__AUTH_SERVER_STARTED__ = true;
  
  try {
    await initializeDatabase();
  } catch (error) {
    logger.error('❌ Database initialization failed:', error);
    // Don't exit in development mode, just log the error
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
  
  // Start HTTP server (always)
  const httpServer = app.listen({ port }, () => {
    logger.info('Auth Service HTTP started', {
      port,
      docs_url: `http://localhost:${port}/docs`,
      openapi_url: `http://localhost:${port}/docs/json`
    });
  });
  
  // Start HTTPS server with mTLS (if enabled)
  if (mtlsConfig.isEnabled()) {
    const httpsServerOptions = {
      port: httpsPort,
      fetch: app.fetch,
      tls: mtlsConfig.getTlsOptions(),
    };
    
    const httpsServer = Bun.serve(httpsServerOptions);
    
    logger.info('Auth Service HTTPS with mTLS started', {
      port: httpsPort,
      docs_url: `https://localhost:${httpsPort}/docs`,
      openapi_url: `https://localhost:${httpsPort}/docs/json`,
      mtls_enabled: true,
      http2_enabled: true,
      server_cert: 'certs/server-cert.pem',
      ca_cert: 'certs/ca-cert.pem'
    });
    
    serverInstance = { http: httpServer, https: httpsServer };
  } else {
    serverInstance = { http: httpServer, https: null };
  }
}

// Only start server if not in test environment and not already started
if (process.env.NODE_ENV !== 'test' && !globalThis.__AUTH_SERVER_STARTED__) {
  startServer().catch((error) => {
    logger.error('❌ Failed to start server:', error);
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
    logger.info('Hot reload detected, but server will not restart');
  });
}
