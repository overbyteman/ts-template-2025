import { EnhancedLogger, PinoEnhancedLogger } from './enhanced-logger';
// Removed ConsoleLogger import - not needed in shared library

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
    
    // Always use PinoEnhancedLogger in shared library
    this.defaultLogger = new PinoEnhancedLogger();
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
    return new PinoEnhancedLogger(); // Use Pino instead of console
  }

  createPinoLogger(): EnhancedLogger {
    return new PinoEnhancedLogger();
  }
}

// Removed ConsoleLoggerAdapter and ConsoleLoggerChild - not needed in shared library

// Export factory instance
export const loggerFactory = DefaultLoggerFactory.getInstance();
