import { Elysia } from 'elysia';

// Request logging middleware
export const requestLoggingMiddleware = new Elysia({ name: 'request-logging' })
  .onRequest(({ request }) => {
    const timestamp = new Date().toISOString();
    const method = request.method;
    const url = request.url;
    const userAgent = request.headers.get('user-agent') || 'Unknown';
    
    console.log(`[${timestamp}] ${method} ${url} - ${userAgent}`);
  });

// Error handling middleware
export const errorHandlingMiddleware = new Elysia({ name: 'error-handling' })
  .onError(({ error, set, request }) => {
    const timestamp = new Date().toISOString();
    const method = request.method;
    const url = request.url;
    
    console.error(`[${timestamp}] ERROR ${method} ${url}:`, error);
    
    // Don't expose internal errors in production
    const isDevelopment = process.env.NODE_ENV === 'development';
    
    set.status = 500;
    return {
      error: 'Internal Server Error',
      message: isDevelopment ? error.message : 'An unexpected error occurred',
      timestamp,
      path: url,
      method
    };
  });

// Security headers middleware
export const securityHeadersMiddleware = new Elysia({ name: 'security-headers' })
  .onAfterHandle(({ set }) => {
    // Add security headers
    set.headers['X-Content-Type-Options'] = 'nosniff';
    set.headers['X-Frame-Options'] = 'DENY';
    set.headers['X-XSS-Protection'] = '1; mode=block';
    set.headers['Referrer-Policy'] = 'strict-origin-when-cross-origin';
    set.headers['Permissions-Policy'] = 'geolocation=(), microphone=(), camera=()';
    
    // Add CORS headers for API endpoints
    if (set.headers['content-type']?.includes('application/json')) {
      set.headers['Access-Control-Allow-Origin'] = '*';
      set.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS';
      set.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With';
    }
  });

// Rate limiting middleware (basic implementation)
export const rateLimitMiddleware = new Elysia({ name: 'rate-limit' })
  .derive(({ request }) => {
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'unknown';
    
    // Simple in-memory rate limiting (in production, use Redis or similar)
    const rateLimitKey = `rate_limit_${ip}`;
    const now = Date.now();
    const windowMs = 15 * 60 * 1000; // 15 minutes
    const maxRequests = 100; // 100 requests per window
    
    // This is a simplified implementation
    // In production, you'd use a proper rate limiting library
    return {
      rateLimitInfo: {
        ip,
        windowMs,
        maxRequests,
        // In a real implementation, you'd check against stored data
        remaining: maxRequests - 1,
        resetTime: now + windowMs
      }
    };
  });
