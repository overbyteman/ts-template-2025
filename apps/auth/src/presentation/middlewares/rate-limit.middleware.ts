import { Context, Next } from 'elysia';
import { container } from '../../infrastructure/container';

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

export const rateLimitMiddleware = (maxRequests: number = 100, windowMs: number = 15 * 60 * 1000) => {
  return async (ctx: Context, next: Next) => {
    try {
      const clientIp = ctx.request?.headers?.get?.('x-forwarded-for') || 
                      ctx.request?.headers?.get?.('x-real-ip') || 
                      'unknown';
      
      const cacheKey = `rate_limit:${clientIp}`;
      const cache = container.cacheService;
      
      const entry = await cache.get<RateLimitEntry>(cacheKey);
      const now = Date.now();
      
      if (!entry || now > entry.resetTime) {
        // Primeira requisição ou janela expirada
        await cache.set(cacheKey, {
          count: 1,
          resetTime: now + windowMs
        }, Math.ceil(windowMs / 1000));
        
        await next();
        return;
      }
      
      if (entry.count >= maxRequests) {
        if (ctx.set) {
          ctx.set.status = 429;
        }
        
        // Record rate limit hit metric if available
        if ((ctx as any).metrics?.rateLimitCounter) {
          (ctx as any).metrics.rateLimitCounter.add(1, { 
            endpoint: ctx.path || 'unknown',
            client_ip: clientIp 
          });
        }
        
        return {
          success: false,
          error: 'Too Many Requests',
          message: `Rate limit exceeded. Try again in ${Math.ceil((entry.resetTime - now) / 1000)} seconds`,
          retryAfter: Math.ceil((entry.resetTime - now) / 1000)
        };
      }
      
      // Incrementar contador
      await cache.set(cacheKey, {
        count: entry.count + 1,
        resetTime: entry.resetTime
      }, Math.ceil((entry.resetTime - now) / 1000));
      
      await next();
    } catch (error) {
      // Em caso de erro no rate limiting, permitir a requisição
      if (next) {
        await next();
      }
    }
  };
};
