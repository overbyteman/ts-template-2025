import { Elysia } from 'elysia';
import { EnhancedOpenTelemetryService } from '../../../../libs/observability/src/enhanced-opentelemetry';

const enhancedOpenTelemetryService = new EnhancedOpenTelemetryService();

export const performanceMiddleware = new Elysia({ name: 'performance' })
  .derive(({ request }) => {
    const startTime = Date.now();
    const startMemory = process.memoryUsage();
    
    return {
      startTime,
      startMemory,
      performanceMetrics: {
        requestStartTime: startTime,
        requestStartMemory: startMemory,
      }
    };
  })
  .onAfterHandle(({ startTime, startMemory, set }) => {
    const endTime = Date.now();
    const endMemory = process.memoryUsage();
    const responseTime = endTime - startTime;
    
    // Calculate memory delta
    const memoryDelta = {
      rss: endMemory.rss - startMemory.rss,
      heapUsed: endMemory.heapUsed - startMemory.heapUsed,
      heapTotal: endMemory.heapTotal - startMemory.heapTotal,
      external: endMemory.external - startMemory.external,
    };

    // Add performance attributes to current span
      enhancedOpenTelemetryService.addSpanAttributes({
      'performance.response_time_ms': responseTime,
      'performance.memory_delta_rss': memoryDelta.rss,
      'performance.memory_delta_heap_used': memoryDelta.heapUsed,
      'performance.memory_delta_heap_total': memoryDelta.heapTotal,
      'performance.memory_delta_external': memoryDelta.external,
    });

    // Log slow requests (> 1 second)
    if (responseTime > 1000) {
      console.warn(`🐌 Slow request detected: ${responseTime}ms`, {
        url: request.url,
        method: request.method,
        status: set.status || 200,
        memoryDelta: memoryDelta.heapUsed,
      });
    }

    // Log high memory usage (> 50MB delta)
    if (memoryDelta.heapUsed > 50 * 1024 * 1024) {
      console.warn(`🧠 High memory usage detected: ${Math.round(memoryDelta.heapUsed / 1024 / 1024)}MB`, {
        url: request.url,
        method: request.method,
        memoryDelta: {
          heapUsed: Math.round(memoryDelta.heapUsed / 1024 / 1024) + 'MB',
          heapTotal: Math.round(memoryDelta.heapTotal / 1024 / 1024) + 'MB',
        }
      });
    }
  })
  .onError(({ startTime, startMemory, error }) => {
    const endTime = Date.now();
    const endMemory = process.memoryUsage();
    const responseTime = endTime - startTime;
    
    const memoryDelta = {
      rss: endMemory.rss - startMemory.rss,
      heapUsed: endMemory.heapUsed - startMemory.heapUsed,
    };

    // Add error performance attributes
      enhancedOpenTelemetryService.addSpanAttributes({
      'performance.response_time_ms': responseTime,
      'performance.memory_delta_rss': memoryDelta.rss,
      'performance.memory_delta_heap_used': memoryDelta.heapUsed,
      'performance.error': 'true',
    });

    console.error(`❌ Request failed with performance impact: ${responseTime}ms`, {
      error: error.message,
      memoryDelta: Math.round(memoryDelta.heapUsed / 1024 / 1024) + 'MB',
    });
  });

// Memory monitoring middleware
export const memoryMonitoringMiddleware = new Elysia({ name: 'memory-monitoring' })
  .derive(() => {
    const memoryUsage = process.memoryUsage();
    
    return {
      memoryStats: {
        rss: memoryUsage.rss,
        heapUsed: memoryUsage.heapUsed,
        heapTotal: memoryUsage.heapTotal,
        external: memoryUsage.external,
        arrayBuffers: memoryUsage.arrayBuffers,
      }
    };
  })
  .onAfterHandle(({ memoryStats }) => {
    // Log memory usage every 100 requests (for monitoring)
    const requestCount = (global as any).requestCount || 0;
    (global as any).requestCount = requestCount + 1;
    
    if (requestCount % 100 === 0) {
      console.log('📊 Memory Usage:', {
        rss: Math.round(memoryStats.rss / 1024 / 1024) + 'MB',
        heapUsed: Math.round(memoryStats.heapUsed / 1024 / 1024) + 'MB',
        heapTotal: Math.round(memoryStats.heapTotal / 1024 / 1024) + 'MB',
        external: Math.round(memoryStats.external / 1024 / 1024) + 'MB',
      });
    }
  });

// Combined performance middleware
export const performance = new Elysia({ name: 'performance-combined' })
  .use(performanceMiddleware)
  .use(memoryMonitoringMiddleware);
