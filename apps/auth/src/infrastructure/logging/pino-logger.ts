import pino from 'pino';
import { trace, context } from '@opentelemetry/api';

export interface Logger {
  info(message: string, meta?: Record<string, any>): void;
  error(message: string, error?: Error, meta?: Record<string, any>): void;
  warn(message: string, meta?: Record<string, any>): void;
  debug(message: string, meta?: Record<string, any>): void;
  child(bindings: Record<string, any>): Logger;
}

export class PinoLogger implements Logger {
  private logger: pino.Logger;

  constructor() {
    const isDevelopment = process.env.NODE_ENV === 'development';
    
    this.logger = pino({
      level: process.env.LOG_LEVEL || 'info',
      base: {
        service: 'auth-service',
        version: '1.0.0',
        environment: process.env.NODE_ENV || 'development'
      },
      formatters: {
        level: (label) => {
          return { level: label };
        },
        log: (object) => {
          // Add OpenTelemetry trace context
          const activeSpan = trace.getActiveSpan();
          if (activeSpan) {
            const spanContext = activeSpan.spanContext();
            return {
              ...object,
              traceId: spanContext.traceId,
              spanId: spanContext.spanId,
              traceFlags: spanContext.traceFlags
            };
          }
          return object;
        }
      },
      serializers: {
        err: pino.stdSerializers.err,
        req: pino.stdSerializers.req,
        res: pino.stdSerializers.res
      }
    });
  }

  info(message: string, meta: Record<string, any> = {}): void {
    this.logger.info(meta, message);
  }

  error(message: string, error?: Error, meta: Record<string, any> = {}): void {
    if (error) {
      this.logger.error({ err: error, ...meta }, message);
    } else {
      this.logger.error(meta, message);
    }
  }

  warn(message: string, meta: Record<string, any> = {}): void {
    this.logger.warn(meta, message);
  }

  debug(message: string, meta: Record<string, any> = {}): void {
    this.logger.debug(meta, message);
  }

  child(bindings: Record<string, any>): Logger {
    const childLogger = this.logger.child(bindings);
    return new PinoLoggerChild(childLogger);
  }
}

class PinoLoggerChild implements Logger {
  constructor(private logger: pino.Logger) {}

  info(message: string, meta: Record<string, any> = {}): void {
    this.logger.info(meta, message);
  }

  error(message: string, error?: Error, meta: Record<string, any> = {}): void {
    if (error) {
      this.logger.error({ err: error, ...meta }, message);
    } else {
      this.logger.error(meta, message);
    }
  }

  warn(message: string, meta: Record<string, any> = {}): void {
    this.logger.warn(meta, message);
  }

  debug(message: string, meta: Record<string, any> = {}): void {
    this.logger.debug(meta, message);
  }

  child(bindings: Record<string, any>): Logger {
    return new PinoLoggerChild(this.logger.child(bindings));
  }
}

// Request logger for HTTP requests
export class RequestLogger {
  private logger: pino.Logger;

  constructor() {
    this.logger = pino({
      level: process.env.LOG_LEVEL || 'info',
      base: {
        service: 'auth-service',
        version: '1.0.0',
        environment: process.env.NODE_ENV || 'development'
      },
      serializers: {
        req: pino.stdSerializers.req,
        res: pino.stdSerializers.res,
        err: pino.stdSerializers.err
      }
    });
  }

  logRequest(req: any, res: any, responseTime: number): void {
    const activeSpan = trace.getActiveSpan();
    const spanContext = activeSpan?.spanContext();
    
    this.logger.info({
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      responseTime,
      userAgent: req.headers['user-agent'],
      ip: req.headers['x-forwarded-for'] || req.connection?.remoteAddress,
      traceId: spanContext?.traceId,
      spanId: spanContext?.spanId
    }, 'HTTP Request');
  }

  logError(req: any, error: Error, responseTime: number): void {
    const activeSpan = trace.getActiveSpan();
    const spanContext = activeSpan?.spanContext();
    
    this.logger.error({
      err: error,
      method: req.method,
      url: req.url,
      responseTime,
      userAgent: req.headers['user-agent'],
      ip: req.headers['x-forwarded-for'] || req.connection?.remoteAddress,
      traceId: spanContext?.traceId,
      spanId: spanContext?.spanId
    }, 'HTTP Request Error');
  }
}
