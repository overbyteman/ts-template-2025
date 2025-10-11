import { Context, Next } from 'elysia';
import { container } from '../../infrastructure/container';

export const loggingMiddleware = async (ctx: Context, next: Next) => {
  const start = Date.now();
  const logger = container.logger;
  const traceId = crypto.randomUUID();
  const spanId = crypto.randomUUID();
  
  // Adicionar IDs de rastreamento ao contexto
  (ctx as any).traceId = traceId;
  (ctx as any).spanId = spanId;

  // Usar o contexto do Elysia corretamente
  const method = (ctx as any).request?.method || 'UNKNOWN';
  const url = (ctx as any).request?.url || 'UNKNOWN';
  const userAgent = (ctx as any).request?.headers?.get?.('user-agent') || 'unknown';
  const clientIp = (ctx as any).request?.headers?.get?.('x-forwarded-for') || 
                  (ctx as any).request?.headers?.get?.('x-real-ip') || 
                  'unknown';

  logger.info('Request started', {
    traceId,
    spanId,
    method,
    url,
    userAgent,
    clientIp
  });

  try {
    await next();
    
    const duration = Date.now() - start;
    const status = (ctx as any).set?.status || 200;
    
    logger.info('Request completed', {
      traceId,
      spanId,
      method,
      url,
      status,
      duration,
      clientIp
    });
  } catch (error) {
    const duration = Date.now() - start;
    const status = (ctx as any).set?.status || 500;
    
    logger.error('Request failed', {
      traceId,
      spanId,
      method,
      url,
      status,
      duration,
      error: error instanceof Error ? error.message : 'Unknown error',
      clientIp
    });
    
    throw error;
  }
};
