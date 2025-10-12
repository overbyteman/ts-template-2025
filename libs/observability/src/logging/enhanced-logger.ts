import pino from 'pino';
import { trace, context } from '@opentelemetry/api';
// Removed container import - not needed in shared library

export interface LogLevel {
  level: 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal';
}

export interface LogContext {
  traceId?: string;
  spanId?: string;
  userId?: string;
  requestId?: string;
  service?: string;
  version?: string;
  environment?: string;
  [key: string]: any;
}

export interface EnhancedLogger {
  trace(message: string, context?: LogContext): void;
  debug(message: string, context?: LogContext): void;
  info(message: string, context?: LogContext): void;
  warn(message: string, context?: LogContext): void;
  error(message: string, error?: Error, context?: LogContext): void;
  fatal(message: string, error?: Error, context?: LogContext): void;
  
  // Security-specific logging
  security(event: string, context?: LogContext): void;
  audit(action: string, context?: LogContext): void;
  performance(operation: string, duration: number, context?: LogContext): void;
  
  // Child logger with context
  child(context: LogContext): EnhancedLogger;
  
  // Flush logs (for graceful shutdown)
  flush(): Promise<void>;
}

export class PinoEnhancedLogger implements EnhancedLogger {
  private logger: pino.Logger;
  private baseContext: LogContext;

  constructor() {
    const isDevelopment = process.env.NODE_ENV === 'development';
    const isProduction = process.env.NODE_ENV === 'production';
    
    this.baseContext = {
      service: 'auth-service',
      version: process.env.SERVICE_VERSION || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
    };

    // Configure Pino based on environment
    const pinoConfig: pino.LoggerOptions = {
      level: process.env.LOG_LEVEL || (isDevelopment ? 'debug' : 'info'),
      base: this.baseContext,
      
      // Formatters
      formatters: {
        level: (label) => ({ level: label }),
        log: (object) => {
          // Add OpenTelemetry trace context
          const activeSpan = trace.getActiveSpan();
          if (activeSpan) {
            const spanContext = activeSpan.spanContext();
            return {
              ...object,
              traceId: spanContext.traceId,
              spanId: spanContext.spanId,
              traceFlags: spanContext.traceFlags,
            };
          }
          return object;
        },
      },
      
      // Serializers
      serializers: {
        err: pino.stdSerializers.err,
        req: pino.stdSerializers.req,
        res: pino.stdSerializers.res,
        user: (user: any) => {
          if (!user) return user;
          return {
            id: user.id,
            email: user.email,
            role: user.role,
            // Never log sensitive data
          };
        },
      },
      
      // Transport configuration
      transport: isDevelopment ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname',
          messageFormat: '[{service}] {msg}',
          errorLikeObjectKeys: ['err', 'error'],
        },
      } : undefined,
      
      // Production optimizations
      ...(isProduction && {
        redact: {
          paths: [
            'password',
            'passwordHash',
            'passwordSalt',
            'token',
            'accessToken',
            'refreshToken',
            'privateKey',
            'secretKey',
            'apiKey',
            'authorization',
            'cookie',
            '*.password',
            '*.token',
            '*.key',
            '*.secret',
          ],
          censor: '[REDACTED]',
        },
      }),
    };

    this.logger = pino(pinoConfig);
  }

  private enrichContext(context: LogContext = {}): LogContext {
    const activeSpan = trace.getActiveSpan();
    const enrichedContext: LogContext = {
      ...this.baseContext,
      ...context,
    };

    // Add OpenTelemetry context if available
    if (activeSpan) {
      const spanContext = activeSpan.spanContext();
      enrichedContext.traceId = spanContext.traceId;
      enrichedContext.spanId = spanContext.spanId;
    }

    // Add request context if available
    const requestContext = context.requestId || this.generateRequestId();
    enrichedContext.requestId = requestContext;

    return enrichedContext;
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  trace(message: string, context: LogContext = {}): void {
    this.logger.trace(this.enrichContext(context), message);
  }

  debug(message: string, context: LogContext = {}): void {
    this.logger.debug(this.enrichContext(context), message);
  }

  info(message: string, context: LogContext = {}): void {
    this.logger.info(this.enrichContext(context), message);
  }

  warn(message: string, context: LogContext = {}): void {
    this.logger.warn(this.enrichContext(context), message);
  }

  error(message: string, error?: Error, context: LogContext = {}): void {
    const enrichedContext = this.enrichContext(context);
    if (error) {
      this.logger.error({ err: error, ...enrichedContext }, message);
    } else {
      this.logger.error(enrichedContext, message);
    }
  }

  fatal(message: string, error?: Error, context: LogContext = {}): void {
    const enrichedContext = this.enrichContext(context);
    if (error) {
      this.logger.fatal({ err: error, ...enrichedContext }, message);
    } else {
      this.logger.fatal(enrichedContext, message);
    }
  }

  security(event: string, context: LogContext = {}): void {
    this.logger.warn(this.enrichContext({
      ...context,
      eventType: 'security',
      severity: 'high',
    }), `🔐 SECURITY: ${event}`);
  }

  audit(action: string, context: LogContext = {}): void {
    this.logger.info(this.enrichContext({
      ...context,
      eventType: 'audit',
      action,
    }), `🔍 AUDIT: ${action}`);
  }

  performance(operation: string, duration: number, context: LogContext = {}): void {
    this.logger.info(this.enrichContext({
      ...context,
      eventType: 'performance',
      operation,
      duration,
      unit: 'ms',
    }), `⚡ PERFORMANCE: ${operation} took ${duration}ms`);
  }

  child(context: LogContext): EnhancedLogger {
    const childLogger = this.logger.child(this.enrichContext(context));
    return new PinoEnhancedLoggerChild(childLogger, this.baseContext);
  }

  async flush(): Promise<void> {
    // Pino doesn't need explicit flushing, but we can add custom logic here
    return Promise.resolve();
  }
}

class PinoEnhancedLoggerChild implements EnhancedLogger {
  constructor(
    private logger: pino.Logger,
    private baseContext: LogContext
  ) {}

  private enrichContext(context: LogContext = {}): LogContext {
    const activeSpan = trace.getActiveSpan();
    const enrichedContext: LogContext = {
      ...this.baseContext,
      ...context,
    };

    if (activeSpan) {
      const spanContext = activeSpan.spanContext();
      enrichedContext.traceId = spanContext.traceId;
      enrichedContext.spanId = spanContext.spanId;
    }

    return enrichedContext;
  }

  trace(message: string, context: LogContext = {}): void {
    this.logger.trace(this.enrichContext(context), message);
  }

  debug(message: string, context: LogContext = {}): void {
    this.logger.debug(this.enrichContext(context), message);
  }

  info(message: string, context: LogContext = {}): void {
    this.logger.info(this.enrichContext(context), message);
  }

  warn(message: string, context: LogContext = {}): void {
    this.logger.warn(this.enrichContext(context), message);
  }

  error(message: string, error?: Error, context: LogContext = {}): void {
    const enrichedContext = this.enrichContext(context);
    if (error) {
      this.logger.error({ err: error, ...enrichedContext }, message);
    } else {
      this.logger.error(enrichedContext, message);
    }
  }

  fatal(message: string, error?: Error, context: LogContext = {}): void {
    const enrichedContext = this.enrichContext(context);
    if (error) {
      this.logger.fatal({ err: error, ...enrichedContext }, message);
    } else {
      this.logger.fatal(enrichedContext, message);
    }
  }

  security(event: string, context: LogContext = {}): void {
    this.logger.warn(this.enrichContext({
      ...context,
      eventType: 'security',
      severity: 'high',
    }), `🔐 SECURITY: ${event}`);
  }

  audit(action: string, context: LogContext = {}): void {
    this.logger.info(this.enrichContext({
      ...context,
      eventType: 'audit',
      action,
    }), `🔍 AUDIT: ${action}`);
  }

  performance(operation: string, duration: number, context: LogContext = {}): void {
    this.logger.info(this.enrichContext({
      ...context,
      eventType: 'performance',
      operation,
      duration,
      unit: 'ms',
    }), `⚡ PERFORMANCE: ${operation} took ${duration}ms`);
  }

  child(context: LogContext): EnhancedLogger {
    const childLogger = this.logger.child(this.enrichContext(context));
    return new PinoEnhancedLoggerChild(childLogger, this.baseContext);
  }

  async flush(): Promise<void> {
    return Promise.resolve();
  }
}

// Global logger instance
let globalLogger: EnhancedLogger | null = null;

export function getLogger(): EnhancedLogger {
  if (!globalLogger) {
    globalLogger = new PinoEnhancedLogger();
  }
  return globalLogger;
}

export function setLogger(logger: EnhancedLogger): void {
  globalLogger = logger;
}

// Convenience functions for quick logging
export const logger = {
  trace: (message: string, context?: LogContext) => getLogger().trace(message, context),
  debug: (message: string, context?: LogContext) => getLogger().debug(message, context),
  info: (message: string, context?: LogContext) => getLogger().info(message, context),
  warn: (message: string, context?: LogContext) => getLogger().warn(message, context),
  error: (message: string, error?: Error, context?: LogContext) => getLogger().error(message, error, context),
  fatal: (message: string, error?: Error, context?: LogContext) => getLogger().fatal(message, error, context),
  
  security: (event: string, context?: LogContext) => getLogger().security(event, context),
  audit: (action: string, context?: LogContext) => getLogger().audit(action, context),
  performance: (operation: string, duration: number, context?: LogContext) => getLogger().performance(operation, duration, context),
  
  child: (context: LogContext) => getLogger().child(context),
  flush: () => getLogger().flush(),
};
