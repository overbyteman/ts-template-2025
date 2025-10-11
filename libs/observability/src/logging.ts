import pino from 'pino';
import { trace, context } from '@opentelemetry/api';

export interface LoggingConfig {
  serviceName: string;
  serviceVersion: string;
  environment: string;
  logLevel: string;
  enablePrettyPrint?: boolean;
  enableTraceContext?: boolean;
}

export interface Logger {
  info(message: string, meta?: Record<string, any>): void;
  error(message: string, error?: Error, meta?: Record<string, any>): void;
  warn(message: string, meta?: Record<string, any>): void;
  debug(message: string, meta?: Record<string, any>): void;
  child(bindings: Record<string, any>): Logger;
}

export class StructuredLogger implements Logger {
  private logger: pino.Logger;

  constructor(private config: LoggingConfig) {
    this.initialize();
  }

  private initialize(): void {
    const isDevelopment = this.config.environment === 'development';
    
    this.logger = pino({
      level: this.config.logLevel,
      base: {
        service: this.config.serviceName,
        version: this.config.serviceVersion,
        environment: this.config.environment,
      },
      formatters: {
        level: (label) => {
          return { level: label };
        },
        log: (object) => {
          // Add OpenTelemetry trace context if enabled
          if (this.config.enableTraceContext) {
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
          }
          return object;
        }
      },
      serializers: {
        err: pino.stdSerializers.err,
        req: pino.stdSerializers.req,
        res: pino.stdSerializers.res,
      },
      transport: this.config.enablePrettyPrint && isDevelopment ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname',
        }
      } : undefined,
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
    return new StructuredLoggerChild(childLogger);
  }
}

class StructuredLoggerChild implements Logger {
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
    const childLogger = this.logger.child(bindings);
    return new StructuredLoggerChild(childLogger);
  }
}

// Request logger for HTTP requests
export class RequestLogger {
  private logger: pino.Logger;

  constructor(config: LoggingConfig) {
    this.logger = pino({
      level: config.logLevel,
      base: {
        service: config.serviceName,
        version: config.serviceVersion,
        environment: config.environment,
      },
      serializers: {
        req: pino.stdSerializers.req,
        res: pino.stdSerializers.res,
        err: pino.stdSerializers.err,
      },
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
      spanId: spanContext?.spanId,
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
      spanId: spanContext?.spanId,
    }, 'HTTP Request Error');
  }
}

// Default configuration
export const defaultLoggingConfig: LoggingConfig = {
  serviceName: process.env.OTEL_SERVICE_NAME || 'auth-service',
  serviceVersion: process.env.OTEL_SERVICE_VERSION || '1.0.0',
  environment: process.env.NODE_ENV || 'development',
  logLevel: process.env.LOG_LEVEL || 'info',
  enablePrettyPrint: process.env.LOG_PRETTY_PRINT === 'true',
  enableTraceContext: process.env.LOG_TRACE_CONTEXT !== 'false',
};

// Singleton instances
let structuredLogger: StructuredLogger | null = null;
let requestLogger: RequestLogger | null = null;

export function initializeLogging(config?: Partial<LoggingConfig>): StructuredLogger {
  if (!structuredLogger) {
    const finalConfig = { ...defaultLoggingConfig, ...config };
    structuredLogger = new StructuredLogger(finalConfig);
  }
  return structuredLogger;
}

export function initializeRequestLogging(config?: Partial<LoggingConfig>): RequestLogger {
  if (!requestLogger) {
    const finalConfig = { ...defaultLoggingConfig, ...config };
    requestLogger = new RequestLogger(finalConfig);
  }
  return requestLogger;
}

export function getLogger(): StructuredLogger | null {
  return structuredLogger;
}

export function getRequestLogger(): RequestLogger | null {
  return requestLogger;
}
