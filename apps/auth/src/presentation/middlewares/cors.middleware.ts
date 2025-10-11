import { Context, Next } from 'elysia';
import { serverConfig } from '../../infrastructure/config/server.config';

export const corsMiddleware = async (ctx: Context, next: Next) => {
  const origin = (ctx as any).request?.headers?.get?.('origin');
  const allowedOrigins = serverConfig.cors.origin;
  
  // Verificar se a origem é permitida
  if (origin && allowedOrigins.includes(origin)) {
    (ctx as any).set.headers['Access-Control-Allow-Origin'] = origin;
  } else if (allowedOrigins.includes('*')) {
    (ctx as any).set.headers['Access-Control-Allow-Origin'] = '*';
  }
  
  (ctx as any).set.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS';
  (ctx as any).set.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With';
  (ctx as any).set.headers['Access-Control-Allow-Credentials'] = serverConfig.cors.credentials.toString();
  (ctx as any).set.headers['Access-Control-Max-Age'] = '86400'; // 24 hours
  
  // Responder a requisições OPTIONS (preflight)
  if ((ctx as any).request?.method === 'OPTIONS') {
    (ctx as any).set.status = 200;
    return '';
  }
  
  await next();
};
