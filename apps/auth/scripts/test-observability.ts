#!/usr/bin/env bun

import { openTelemetryService } from '../src/infrastructure/observability/opentelemetry';
import { PinoLogger } from '../src/infrastructure/logging/pino-logger';

async function testObservability() {
  console.log('🧪 Testing Observability Services...\n');

  try {
    // Test OpenTelemetry
    console.log('1. Testing OpenTelemetry...');
    
    const isReady = openTelemetryService.isReady();
    console.log(`✅ OpenTelemetry initialized: ${isReady}`);
    
    if (isReady) {
      const traceId = openTelemetryService.getCurrentTraceId();
      const spanId = openTelemetryService.getCurrentSpanId();
      console.log(`✅ Current trace ID: ${traceId || 'none'}`);
      console.log(`✅ Current span ID: ${spanId || 'none'}`);
    }

    // Test span creation
    console.log('\n2. Testing span creation...');
    await openTelemetryService.withSpan('test-operation', async () => {
      console.log('✅ Span created and active');
      
      // Add attributes
      openTelemetryService.addSpanAttributes({
        'test.operation': 'observability-test',
        'test.user': 'test-user',
        'test.environment': 'development'
      });
      console.log('✅ Span attributes added');

      // Add event
      openTelemetryService.addSpanEvent('test-event', {
        'event.type': 'test',
        'event.message': 'Testing observability'
      });
      console.log('✅ Span event added');

      // Simulate some work
      await new Promise(resolve => setTimeout(resolve, 100));
    });
    console.log('✅ Span completed successfully');

    // Test metrics
    console.log('\n3. Testing metrics...');
    const requestCounter = openTelemetryService.createCounter('test_requests_total', 'Total test requests');
    const requestDuration = openTelemetryService.createHistogram('test_request_duration_ms', 'Test request duration');
    const activeConnections = openTelemetryService.createGauge('test_active_connections', 'Test active connections');

    requestCounter.add(1, { endpoint: '/test', method: 'GET' });
    requestDuration.record(150, { endpoint: '/test' });
    activeConnections.add(1);
    
    console.log('✅ Counter metric recorded');
    console.log('✅ Histogram metric recorded');
    console.log('✅ Gauge metric recorded');

    // Test Pino Logger
    console.log('\n4. Testing Pino Logger...');
    const logger = new PinoLogger();
    
    logger.info('Test info message', { 
      userId: 'test-user-123',
      action: 'test-action',
      metadata: { test: true }
    });
    console.log('✅ Info log recorded');

    logger.warn('Test warning message', { 
      warning: 'test-warning',
      severity: 'medium'
    });
    console.log('✅ Warning log recorded');

    logger.error('Test error message', new Error('Test error'), { 
      errorCode: 'TEST_ERROR',
      context: 'test-context'
    });
    console.log('✅ Error log recorded');

    // Test child logger
    const childLogger = logger.child({ service: 'test-service' });
    childLogger.info('Child logger test', { child: true });
    console.log('✅ Child logger test completed');

    console.log('\n🎉 All observability tests completed successfully!');

  } catch (error) {
    console.error('❌ Observability test failed:', error);
    process.exit(1);
  } finally {
    // Shutdown OpenTelemetry
    console.log('\n5. Shutting down OpenTelemetry...');
    await openTelemetryService.shutdown();
    console.log('✅ OpenTelemetry shutdown completed');
  }
}

// Run the test
testObservability();
