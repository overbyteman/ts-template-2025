import { EnhancedLogger, PinoEnhancedLogger } from './enhanced-logger';
import { ConsoleLogger } from './logger';

export interface LoggerFactory {
  createLogger(context?: Record<string, any>): EnhancedLogger;
  createConsoleLogger(): EnhancedLogger;
  createPinoLogger(): EnhancedLogger;
}

export class DefaultLoggerFactory implements LoggerFactory {
  private static instance: DefaultLoggerFactory;
  private defaultLogger: EnhancedLogger;

  private constructor() {
    // Determine logger type based on environment
    const isDevelopment = process.env.NODE_ENV === 'development';
    const useConsole = process.env.USE_CONSOLE_LOGGER === 'true';
    
    if (isDevelopment && useConsole) {
      this.defaultLogger = new ConsoleLoggerAdapter();
    } else {
      this.defaultLogger = new PinoEnhancedLogger();
    }
  }

  public static getInstance(): DefaultLoggerFactory {
    if (!DefaultLoggerFactory.instance) {
      DefaultLoggerFactory.instance = new DefaultLoggerFactory();
    }
    return DefaultLoggerFactory.instance;
  }

  createLogger(context?: Record<string, any>): EnhancedLogger {
    if (context) {
      return this.defaultLogger.child(context);
    }
    return this.defaultLogger;
  }

  createConsoleLogger(): EnhancedLogger {
    return new ConsoleLoggerAdapter();
  }

  createPinoLogger(): EnhancedLogger {
    return new PinoEnhancedLogger();
  }
}

// Adapter to make ConsoleLogger compatible with EnhancedLogger interface
class ConsoleLoggerAdapter implements EnhancedLogger {
  private formatMessage(level: string, message: string, context?: any): string {
    const timestamp = new Date().toISOString();
    const contextStr = context ? ` ${JSON.stringify(context)}` : '';
    return `[${timestamp}] ${level.toUpperCase()}: ${message}${contextStr}`;
  }

  trace(message: string, context?: any): void {
    if (process.env.NODE_ENV === 'development') {
      console.trace(this.formatMessage('trace', message, context));
    }
  }

  debug(message: string, context?: any): void {
    if (process.env.NODE_ENV === 'development') {
      logger.debug(this.formatMessage('debug', message, context));
    }
  }

  info(message: string, context?: any): void {
    logger.info(this.formatMessage('info', message, context));
  }

  warn(message: string, context?: any): void {
    logger.warn(this.formatMessage('warn', message, context));
  }

  error(message: string, error?: Error, context?: any): void {
    const errorContext = error ? { error: error.message, stack: error.stack, ...context } : context;
    logger.error(this.formatMessage('error', message, errorContext));
  }

  fatal(message: string, error?: Error, context?: any): void {
    const errorContext = error ? { error: error.message, stack: error.stack, ...context } : context;
    logger.error(this.formatMessage('fatal', message, errorContext));
  }

  security(event: string, context?: any): void {
    logger.security('this.formatMessage(security, `🔐 SECURITY: ${event}`, context)');
  }

  audit(action: string, context?: any): void {
    logger.info(this.formatMessage('audit', `🔍 AUDIT: ${action}`, context));
  }

  performance(operation: string, duration: number, context?: any): void {
    logger.info(this.formatMessage('performance', `⚡ PERFORMANCE: ${operation} took ${duration}ms`, context));
  }

  child(context: Record<string, any>): EnhancedLogger {
    return new ConsoleLoggerChild(context);
  }

  async flush(): Promise<void> {
    return Promise.resolve();
  }
}

class ConsoleLoggerChild implements EnhancedLogger {
  constructor(private parentContext: Record<string, any>) {}

  private formatMessage(level: string, message: string, context?: any): string {
    const timestamp = new Date().toISOString();
    const combinedContext = { ...this.parentContext, ...context };
    const contextStr = combinedContext ? ` ${JSON.stringify(combinedContext)}` : '';
    return `[${timestamp}] ${level.toUpperCase()}: ${message}${contextStr}`;
  }

  trace(message: string, context?: any): void {
    if (process.env.NODE_ENV === 'development') {
      console.trace(this.formatMessage('trace', message, context));
    }
  }

  debug(message: string, context?: any): void {
    if (process.env.NODE_ENV === 'development') {
      logger.debug(this.formatMessage('debug', message, context));
    }
  }

  info(message: string, context?: any): void {
    logger.info(this.formatMessage('info', message, context));
  }

  warn(message: string, context?: any): void {
    logger.warn(this.formatMessage('warn', message, context));
  }

  error(message: string, error?: Error, context?: any): void {
    const errorContext = error ? { error: error.message, stack: error.stack, ...context } : context;
    logger.error(this.formatMessage('error', message, errorContext));
  }

  fatal(message: string, error?: Error, context?: any): void {
    const errorContext = error ? { error: error.message, stack: error.stack, ...context } : context;
    logger.error(this.formatMessage('fatal', message, errorContext));
  }

  security(event: string, context?: any): void {
    logger.security('this.formatMessage(security, `🔐 SECURITY: ${event}`, context)');
  }

  audit(action: string, context?: any): void {
    logger.info(this.formatMessage('audit', `🔍 AUDIT: ${action}`, context));
  }

  performance(operation: string, duration: number, context?: any): void {
    logger.info(this.formatMessage('performance', `⚡ PERFORMANCE: ${operation} took ${duration}ms`, context));
  }

  child(context: Record<string, any>): EnhancedLogger {
    return new ConsoleLoggerChild({ ...this.parentContext, ...context });
  }

  async flush(): Promise<void> {
    return Promise.resolve();
  }
}

// Export factory instance
export const loggerFactory = DefaultLoggerFactory.getInstance();
