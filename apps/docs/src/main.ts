import { Elysia } from 'elysia';
import { cors } from '@elysiajs/cors';
import { staticPlugin } from '@elysiajs/static';
import { docsRoutes } from './routes/docs.routes';
import { apiRoutes } from './routes/api.routes';
import { loadConfig } from './config/app.config';

// Load configuration
const config = loadConfig();

const app = new Elysia({ name: 'docs-service' })
  // CORS configuration
  .use(cors({
    origin: config.cors.origins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  }))
  
  // Static files
  .use(staticPlugin({
    assets: 'public',
    prefix: '/static'
  }))
  
  // Health check
  .get('/health', () => ({
    status: 'healthy',
    service: 'docs',
    version: config.app.version,
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  }))
  
  // API routes
  .use(apiRoutes)
  
  // Documentation routes
  .use(docsRoutes)
  
  // Root redirect to docs
  .get('/', ({ set }) => {
    set.redirect = '/docs';
  })
  
  // Error handling
  .onError(({ error, set }) => {
    console.error('Docs service error:', error);
    set.status = 500;
    return {
      error: 'Internal Server Error',
      message: error.message,
      timestamp: new Date().toISOString()
    };
  })
  
  // Global logging
  .onRequest(({ request }) => {
    console.log(`[${new Date().toISOString()}] ${request.method} ${request.url}`);
  });

// Start server
const server = app.listen({
  port: config.server.port,
  hostname: config.server.hostname
});

console.log(`🚀 Docs service running on http://${config.server.hostname}:${config.server.port}`);
console.log(`📚 API Documentation: http://${config.server.hostname}:${config.server.port}/docs`);
console.log(`🔍 Health Check: http://${config.server.hostname}:${config.server.port}/health`);

export default app;
