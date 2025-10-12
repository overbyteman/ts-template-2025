import { trace, metrics, context, SpanKind, SpanStatusCode } from '@opentelemetry/api';
import { logger } from '../logging/enhanced-logger';

export class OpenTelemetryService {
  private isInitialized = false;
  private tracer: any;
  private meter: any;

  constructor() {
    this.initialize();
  }

  private initialize(): void {
    if (this.isInitialized) {
      return;
    }

    try {
      // Initialize basic OpenTelemetry components
      this.tracer = trace.getTracer('auth-service', '1.0.0');
      this.meter = metrics.getMeter('auth-service', '1.0.0');

      this.isInitialized = true;
      logger.info('✅ OpenTelemetry initialized successfully (simplified mode)');
    } catch (error) {
      logger.error('❌ Failed to initialize OpenTelemetry:', error);
      // Don't throw error, just log it and continue without tracing
    }
  }

  // Create a new span
  createSpan(name: string, options?: any) {
    if (!this.isInitialized) {
      return { setAttributes: () => {}, setStatus: () => {}, end: () => {}, recordException: () => {}, addEvent: () => {} };
    }
    return this.tracer.startSpan(name, options);
  }

  // Create a span with automatic context management
  async withSpan<T>(name: string, fn: () => Promise<T>, options?: any): Promise<T> {
    if (!this.isInitialized) {
      return await fn();
    }
    
    const span = this.tracer.startSpan(name, options);
    
    try {
      return await context.with(trace.setSpan(context.active(), span), fn);
    } catch (error) {
      span.recordException(error as Error);
      span.setStatus({ code: SpanStatusCode.ERROR, message: (error as Error).message });
      throw error;
    } finally {
      span.end();
    }
  }

  // Add attributes to current span
  addSpanAttributes(attributes: Record<string, any>): void {
    const activeSpan = trace.getActiveSpan();
    if (activeSpan) {
      activeSpan.setAttributes(attributes);
    }
  }

  // Add events to current span
  addSpanEvent(name: string, attributes?: Record<string, any>): void {
    const activeSpan = trace.getActiveSpan();
    if (activeSpan) {
      activeSpan.addEvent(name, attributes);
    }
  }

  // Create a counter metric
  createCounter(name: string, description?: string) {
    if (!this.isInitialized) {
      return { add: () => {} };
    }
    return this.meter.createCounter(name, {
      description: description || `Counter for ${name}`,
    });
  }

  // Create a histogram metric
  createHistogram(name: string, description?: string) {
    if (!this.isInitialized) {
      return { record: () => {} };
    }
    return this.meter.createHistogram(name, {
      description: description || `Histogram for ${name}`,
    });
  }

  // Create a gauge metric
  createGauge(name: string, description?: string) {
    if (!this.isInitialized) {
      return { add: () => {} };
    }
    return this.meter.createUpDownCounter(name, {
      description: description || `Gauge for ${name}`,
    });
  }

  // Shutdown OpenTelemetry
  async shutdown(): Promise<void> {
    this.isInitialized = false;
    logger.info('✅ OpenTelemetry shutdown completed');
  }

  // Get current trace ID
  getCurrentTraceId(): string | undefined {
    const activeSpan = trace.getActiveSpan();
    return activeSpan?.spanContext().traceId;
  }

  // Get current span ID
  getCurrentSpanId(): string | undefined {
    const activeSpan = trace.getActiveSpan();
    return activeSpan?.spanContext().spanId;
  }

  // Check if OpenTelemetry is initialized
  isReady(): boolean {
    return this.isInitialized;
  }
}

// Singleton instance
export const openTelemetryService = new OpenTelemetryService();

// Export commonly used functions
export const { createSpan, withSpan, addSpanAttributes, addSpanEvent } = openTelemetryService;
export const { createCounter, createHistogram, createGauge } = openTelemetryService;
