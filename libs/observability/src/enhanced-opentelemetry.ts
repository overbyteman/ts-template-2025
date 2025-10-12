import { trace, metrics, context, SpanKind, SpanStatusCode } from '@opentelemetry/api';
import { loggerFactory } from './logging/logger-factory';

const logger = loggerFactory.createLogger();

export class EnhancedOpenTelemetryService {
  private isInitialized = false;
  private tracer: any;
  private meter: any;
  private logger: any;
  private commonMetrics: any;

  constructor() {
    this.initialize();
  }

  private initialize(): void {
    if (this.isInitialized) {
      return;
    }

    try {
      // Initialize observability services with enhanced configuration
      this.tracer = trace.getTracer('auth-service', '1.0.0');
      this.meter = metrics.getMeter('auth-service', '1.0.0');
      
      // Initialize common metrics
      this.initializeCommonMetrics();
      
      this.isInitialized = true;
      logger.info('✅ Enhanced OpenTelemetry initialized successfully');
    } catch (error) {
      logger.error('❌ Failed to initialize Enhanced OpenTelemetry:', error);
      // Fallback to basic initialization
      this.initializeFallback();
    }
  }

  private initializeFallback(): void {
    try {
      this.tracer = trace.getTracer('auth-service', '1.0.0');
      this.meter = metrics.getMeter('auth-service', '1.0.0');
      
      this.isInitialized = true;
      logger.info('✅ OpenTelemetry initialized successfully (fallback mode)');
    } catch (error) {
      logger.error('❌ Failed to initialize OpenTelemetry fallback:', error);
    }
  }

  private initializeCommonMetrics(): void {
    // HTTP metrics
    this.commonMetrics = {
      httpRequestsTotal: this.createCounter('http_requests_total', 'Total number of HTTP requests'),
      httpRequestDuration: this.createHistogram('http_request_duration_ms', 'HTTP request duration in milliseconds'),
      httpActiveConnections: this.createGauge('http_active_connections', 'Number of active HTTP connections'),
      httpErrorsTotal: this.createCounter('http_errors_total', 'Total number of HTTP errors'),
      
      // Auth metrics
      authLoginAttempts: this.createCounter('auth_login_attempts_total', 'Total number of login attempts'),
      authLoginSuccess: this.createCounter('auth_login_success_total', 'Total number of successful logins'),
      authLoginFailures: this.createCounter('auth_login_failures_total', 'Total number of failed logins'),
      authTokenValidations: this.createCounter('auth_token_validations_total', 'Total number of token validations'),
      authTokenRefresh: this.createCounter('auth_token_refresh_total', 'Total number of token refreshes'),
      
      // Database metrics
      dbConnectionsActive: this.createGauge('db_connections_active', 'Number of active database connections'),
      dbQueriesTotal: this.createCounter('db_queries_total', 'Total number of database queries'),
      dbQueryDuration: this.createHistogram('db_query_duration_ms', 'Database query duration in milliseconds'),
      dbErrorsTotal: this.createCounter('db_errors_total', 'Total number of database errors'),
      
      // System metrics
      memoryUsage: this.createGauge('memory_usage_bytes', 'Memory usage in bytes'),
      cpuUsage: this.createGauge('cpu_usage_percent', 'CPU usage percentage'),
      gcDuration: this.createHistogram('gc_duration_ms', 'Garbage collection duration in milliseconds'),
    };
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

  // Get common metrics
  getCommonMetrics() {
    return this.commonMetrics;
  }

  // Record HTTP request metrics
  recordHttpRequest(method: string, path: string, statusCode: number, duration: number): void {
    if (!this.commonMetrics) return;

    const statusClass = statusCode >= 200 && statusCode < 300 ? '2xx' : 
                       statusCode >= 300 && statusCode < 400 ? '3xx' :
                       statusCode >= 400 && statusCode < 500 ? '4xx' : '5xx';

    this.commonMetrics.httpRequestsTotal.add(1, { 
      method, 
      path, 
      status: statusCode.toString(),
      status_class: statusClass
    });

    this.commonMetrics.httpRequestDuration.record(duration, { 
      method, 
      path, 
      status: statusCode.toString() 
    });

    if (statusCode >= 400) {
      this.commonMetrics.httpErrorsTotal.add(1, { 
        method, 
        path, 
        status: statusCode.toString(),
        error_type: statusClass
      });
    }
  }

  // Record auth metrics
  recordAuthLoginAttempt(method: string, success: boolean): void {
    if (!this.commonMetrics) return;

    this.commonMetrics.authLoginAttempts.add(1, { method });

    if (success) {
      this.commonMetrics.authLoginSuccess.add(1, { method });
    } else {
      this.commonMetrics.authLoginFailures.add(1, { method });
    }
  }

  recordAuthTokenValidation(success: boolean): void {
    if (!this.commonMetrics) return;

    this.commonMetrics.authTokenValidations.add(1, { 
      success: success.toString() 
    });
  }

  recordAuthTokenRefresh(): void {
    if (!this.commonMetrics) return;

    this.commonMetrics.authTokenRefresh.add(1);
  }

  // Record database metrics
  recordDbQuery(query: string, duration: number, success: boolean): void {
    if (!this.commonMetrics) return;

    this.commonMetrics.dbQueriesTotal.add(1, { 
      query_type: query.split(' ')[0].toLowerCase(),
      success: success.toString()
    });

    this.commonMetrics.dbQueryDuration.record(duration, { 
      query_type: query.split(' ')[0].toLowerCase() 
    });

    if (!success) {
      this.commonMetrics.dbErrorsTotal.add(1, { 
        query_type: query.split(' ')[0].toLowerCase() 
      });
    }
  }

  // Record system metrics
  recordMemoryUsage(): void {
    if (!this.commonMetrics) return;

    const memUsage = process.memoryUsage();
    this.commonMetrics.memoryUsage.add(memUsage.heapUsed, { type: 'heap_used' });
    this.commonMetrics.memoryUsage.add(memUsage.heapTotal, { type: 'heap_total' });
    this.commonMetrics.memoryUsage.add(memUsage.rss, { type: 'rss' });
    this.commonMetrics.memoryUsage.add(memUsage.external, { type: 'external' });
  }

  // Shutdown OpenTelemetry
  async shutdown(): Promise<void> {
    this.isInitialized = false;
    logger.info('✅ Enhanced OpenTelemetry shutdown completed');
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
export const enhancedOpenTelemetryService = new EnhancedOpenTelemetryService();

// Export commonly used functions
export const { createSpan, withSpan, addSpanAttributes, addSpanEvent } = enhancedOpenTelemetryService;
export const { createCounter, createHistogram, createGauge } = enhancedOpenTelemetryService;
export const { recordHttpRequest, recordAuthLoginAttempt, recordAuthTokenValidation, recordAuthTokenRefresh, recordDbQuery, recordMemoryUsage } = enhancedOpenTelemetryService;
