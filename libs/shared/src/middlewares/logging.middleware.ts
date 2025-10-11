import { Context, Next } from 'elysia';

export interface LoggingContext extends Context {
  traceId?: string;
  spanId?: string;
  userId?: string;
}

export const loggingMiddleware = async (ctx: LoggingContext, next: Next) => {
  const start = Date.now();
  const traceId = crypto.randomUUID();
  const spanId = crypto.randomUUID();
  
  ctx.traceId = traceId;
  ctx.spanId = spanId;

  // Usar o contexto do Elysia corretamente
  const method = (ctx as any).request?.method || 'UNKNOWN';
  const url = (ctx as any).request?.url || 'UNKNOWN';

  console.log(`[${new Date().toISOString()}] ${method} ${url} - TraceId: ${traceId}, SpanId: ${spanId}`);

  await next();

  const duration = Date.now() - start;
  const status = (ctx as any).set?.status || 200;
  console.log(`[${new Date().toISOString()}] ${method} ${url} - ${status} - ${duration}ms - TraceId: ${traceId}`);
};
