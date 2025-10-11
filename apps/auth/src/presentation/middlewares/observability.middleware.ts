import { Elysia } from 'elysia';
import { trace, context } from '@opentelemetry/api';
import { RequestLogger } from '../../infrastructure/logging/pino-logger';
import { openTelemetryService } from '../../infrastructure/observability/opentelemetry';

const requestLogger = new RequestLogger();

export const observabilityMiddleware = new Elysia({ name: 'observability' })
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
    const span = openTelemetryService.createSpan(`HTTP ${method} ${pathname}`, {
      attributes: {
        'http.method': method,
        'http.url': request.url,
        'http.route': pathname,
        'http.user_agent': userAgent,
        'http.client_ip': ip,
        'service.name': 'auth-service',
        'service.version': '1.0.0'
      }
    });

    // Set span as active
    const activeContext = trace.setSpan(context.active(), span);

    return {
      span,
      context: activeContext,
      startTime,
      requestInfo: {
        method,
        url: request.url,
        pathname,
        userAgent,
        ip
      }
    };
  })
  .onAfterHandle(({ span, startTime, requestInfo, set }) => {
    const responseTime = Date.now() - startTime;
    const statusCode = set.status || 200;

    // Add response attributes to span
    span.setAttributes({
      'http.status_code': statusCode,
      'http.response_time': responseTime
    });

    // Set span status based on status code
    if (statusCode >= 400) {
      span.setStatus({ code: 1, message: `HTTP ${statusCode}` });
    } else {
      span.setStatus({ code: 0 });
    }

    // Log the request
    const mockReq = {
      method: requestInfo.method,
      url: requestInfo.url,
      headers: {
        'user-agent': requestInfo.userAgent,
        'x-forwarded-for': requestInfo.ip
      }
    };

    const mockRes = {
      statusCode
    };

    requestLogger.logRequest(mockReq, mockRes, responseTime);

    // End the span
    span.end();
  })
  .onError(({ error, span, startTime, requestInfo, set }) => {
    const responseTime = Date.now() - startTime;
    const statusCode = set.status || 500;

    // Record error in span
    span.recordException(error);
    span.setStatus({ code: 1, message: error.message });
    span.setAttributes({
      'http.status_code': statusCode,
      'http.response_time': responseTime,
      'error.name': error.name,
      'error.message': error.message
    });

    // Log the error
    const mockReq = {
      method: requestInfo.method,
      url: requestInfo.url,
      headers: {
        'user-agent': requestInfo.userAgent,
        'x-forwarded-for': requestInfo.ip
      }
    };

    requestLogger.logError(mockReq, error, responseTime);

    // End the span
    span.end();
  });

// Metrics middleware
export const metricsMiddleware = new Elysia({ name: 'metrics' })
  .derive(() => {
    // Create metrics
    const requestCounter = openTelemetryService.createCounter('http_requests_total', 'Total number of HTTP requests');
    const requestDuration = openTelemetryService.createHistogram('http_request_duration_ms', 'HTTP request duration in milliseconds');
    const activeConnections = openTelemetryService.createGauge('http_active_connections', 'Number of active HTTP connections');
    const rateLimitCounter = openTelemetryService.createCounter('rate_limit_hits_total', 'Total number of rate limit hits');

    return {
      metrics: {
        requestCounter,
        requestDuration,
        activeConnections,
        rateLimitCounter
      }
    };
  })
  .onBeforeHandle(({ metrics }) => {
    // Increment active connections
    metrics.activeConnections.add(1);
  })
  .onAfterHandle(({ metrics, startTime, set }) => {
    const duration = Date.now() - startTime;
    const status = set.status || 200;
    
    // Record metrics with status labels
    metrics.requestCounter.add(1, { 
      status: status.toString(),
      status_class: status >= 200 && status < 300 ? '2xx' : 
                   status >= 300 && status < 400 ? '3xx' :
                   status >= 400 && status < 500 ? '4xx' : '5xx'
    });
    metrics.requestDuration.record(duration, { status: status.toString() });
    metrics.activeConnections.add(-1);
  })
  .onError(({ metrics, startTime, set }) => {
    const duration = Date.now() - startTime;
    const status = set.status || 500;
    
    // Record error metrics
    metrics.requestCounter.add(1, { 
      status: status.toString(),
      status_class: '5xx',
      error: 'true'
    });
    metrics.requestDuration.record(duration, { status: status.toString(), error: 'true' });
    metrics.activeConnections.add(-1);
  });

// Combined observability middleware
export const observability = new Elysia({ name: 'observability-combined' })
  .use(observabilityMiddleware)
  .use(metricsMiddleware);
