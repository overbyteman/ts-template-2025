import { Elysia } from 'elysia';
import { trace, context } from '@opentelemetry/api';
import { loggerFactory } from '../../../../libs/observability/src/logging/logger-factory';
import { EnhancedOpenTelemetryService } from '../../../../libs/observability/src/enhanced-opentelemetry';

const logger = loggerFactory.createLogger();
const enhancedOpenTelemetryService = new EnhancedOpenTelemetryService();

// Use the enhanced logger directly

export const enhancedObservabilityMiddleware = new Elysia({ name: 'enhanced-observability' })
  .derive(({ request, set }) => {
    const startTime = Date.now();
    const method = request.method;
    const url = new URL(request.url);
    const pathname = url.pathname;
    const userAgent = request.headers.get('user-agent') || 'unknown';
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'unknown';

    // Create span for the request
    const span = enhancedOpenTelemetryService.createSpan(`HTTP ${method} ${pathname}`, {
      kind: 1, // SpanKind.SERVER
      attributes: {
        'http.method': method,
        'http.url': request.url,
        'http.route': pathname,
        'http.user_agent': userAgent,
        'http.client_ip': ip,
        'http.request.start_time': startTime,
      }
    });

    // Set span as active
    const activeContext = trace.setSpan(context.active(), span);

    return {
      startTime,
      span,
      activeContext,
      requestInfo: {
        method,
        pathname,
        userAgent,
        ip,
        url: request.url,
      }
    };
  })
  .onBeforeHandle(({ span, requestInfo }) => {
    // Add request attributes to span
    enhancedOpenTelemetryService.addSpanAttributes({
      'http.request.size': request.headers.get('content-length') || '0',
      'http.request.content_type': request.headers.get('content-type') || 'unknown',
    });

    // Log request start
    logger.info('HTTP Request Start', {
      method: requestInfo.method,
      url: requestInfo.url,
      userAgent: requestInfo.userAgent
    });

    // Record HTTP request start
    enhancedOpenTelemetryService.addSpanEvent('http.request.start', {
      'http.method': requestInfo.method,
      'http.path': requestInfo.pathname,
      'http.user_agent': requestInfo.userAgent,
    });
  })
  .onAfterHandle(({ span, startTime, requestInfo, set }) => {
    const endTime = Date.now();
    const duration = endTime - startTime;
    const statusCode = set.status || 200;

    // Add response attributes to span
    enhancedOpenTelemetryService.addSpanAttributes({
      'http.status_code': statusCode,
      'http.response.size': '0', // Would need response size
      'http.response.duration_ms': duration,
    });

    // Set span status based on HTTP status code
    if (statusCode >= 400) {
      span.setStatus({ code: 2, message: `HTTP ${statusCode}` }); // SpanStatusCode.ERROR
    } else {
      span.setStatus({ code: 1 }); // SpanStatusCode.OK
    }

    // Record HTTP request metrics
    enhancedOpenTelemetryService.recordHttpRequest(
      requestInfo.method,
      requestInfo.pathname,
      statusCode,
      duration
    );

    // Log request completion
    logger.info('HTTP Request Complete', {
      method: requestInfo.method,
      url: requestInfo.url,
      statusCode,
      responseTime: duration,
      userAgent: requestInfo.userAgent
    });

    // Add completion event
    enhancedOpenTelemetryService.addSpanEvent('http.request.complete', {
      'http.status_code': statusCode,
      'http.duration_ms': duration,
      'http.response.success': statusCode < 400,
    });

    // End the span
    span.end();
  })
  .onError(({ error, span, startTime, requestInfo, set }) => {
    const endTime = Date.now();
    const duration = endTime - startTime;
    const statusCode = set.status || 500;

    // Record exception in span
    span.recordException(error);
    span.setStatus({ 
      code: 2, // SpanStatusCode.ERROR
      message: error.message 
    });

    // Add error attributes
    enhancedOpenTelemetryService.addSpanAttributes({
      'http.status_code': statusCode,
      'http.error': true,
      'error.type': error.constructor.name,
      'error.message': error.message,
      'http.response.duration_ms': duration,
    });

    // Record HTTP error metrics
    enhancedOpenTelemetryService.recordHttpRequest(
      requestInfo.method,
      requestInfo.pathname,
      statusCode,
      duration
    );

    // Log error
    logger.error('HTTP Request Error', error, {
      method: requestInfo.method,
      url: requestInfo.url,
      responseTime: duration,
      userAgent: requestInfo.userAgent
    });

    // Add error event
    enhancedOpenTelemetryService.addSpanEvent('http.request.error', {
      'error.type': error.constructor.name,
      'error.message': error.message,
      'http.status_code': statusCode,
      'http.duration_ms': duration,
    });

    // End the span
    span.end();
  });

// Enhanced metrics middleware
export const enhancedMetricsMiddleware = new Elysia({ name: 'enhanced-metrics' })
  .derive(() => {
    // Get common metrics
    const commonMetrics = enhancedOpenTelemetryService.getCommonMetrics();

    return {
      metrics: commonMetrics
    };
  })
  .onBeforeHandle(({ metrics }) => {
    // Increment active connections
    if (metrics?.httpActiveConnections) {
      metrics.httpActiveConnections.add(1);
    }
  })
  .onAfterHandle(({ metrics, startTime, set }) => {
    const duration = Date.now() - startTime;
    const status = set.status || 200;
    
    // Decrement active connections
    if (metrics?.httpActiveConnections) {
      metrics.httpActiveConnections.add(-1);
    }

    // Record additional metrics if available
    if (metrics?.httpRequestsTotal) {
      metrics.httpRequestsTotal.add(1, { 
        status: status.toString(),
        status_class: status >= 200 && status < 300 ? '2xx' : 
                     status >= 300 && status < 400 ? '3xx' :
                     status >= 400 && status < 500 ? '4xx' : '5xx'
      });
    }

    if (metrics?.httpRequestDuration) {
      metrics.httpRequestDuration.record(duration, { status: status.toString() });
    }
  })
  .onError(({ metrics, startTime, set }) => {
    const duration = Date.now() - startTime;
    const status = set.status || 500;
    
    // Decrement active connections
    if (metrics?.httpActiveConnections) {
      metrics.httpActiveConnections.add(-1);
    }

    // Record error metrics
    if (metrics?.httpErrorsTotal) {
      metrics.httpErrorsTotal.add(1, { 
        status: status.toString(),
        status_class: '5xx',
        error: 'true'
      });
    }
  });

// Combined enhanced observability middleware
export const enhancedObservability = new Elysia({ name: 'enhanced-observability-combined' })
  .use(enhancedObservabilityMiddleware)
  .use(enhancedMetricsMiddleware);
