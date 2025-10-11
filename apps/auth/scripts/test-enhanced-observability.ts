#!/usr/bin/env bun

import { enhancedOpenTelemetryService } from '../src/infrastructure/observability/enhanced-opentelemetry';
import { PinoLogger } from '../src/infrastructure/logging/pino-logger';

async function testEnhancedObservability() {
  console.log('🧪 Testing Enhanced Observability Services...\n');

  try {
    // Test Enhanced OpenTelemetry
    console.log('1. Testing Enhanced OpenTelemetry...');
    
    const isReady = enhancedOpenTelemetryService.isReady();
    console.log(`✅ Enhanced OpenTelemetry initialized: ${isReady}`);
    
    if (isReady) {
      const traceId = enhancedOpenTelemetryService.getCurrentTraceId();
      const spanId = enhancedOpenTelemetryService.getCurrentSpanId();
      console.log(`✅ Current trace ID: ${traceId || 'none'}`);
      console.log(`✅ Current span ID: ${spanId || 'none'}`);
    }

    // Test span creation
    console.log('\n2. Testing enhanced span creation...');
    await enhancedOpenTelemetryService.withSpan('enhanced-test-operation', async () => {
      console.log('✅ Enhanced span created and active');
      
      // Add attributes
      enhancedOpenTelemetryService.addSpanAttributes({
        'test.operation': 'enhanced-observability-test',
        'test.user': 'test-user',
        'test.environment': 'development',
        'test.version': '2.0.0'
      });
      console.log('✅ Enhanced span attributes added');

      // Add event
      enhancedOpenTelemetryService.addSpanEvent('enhanced-test-event', {
        'event.type': 'enhanced-test',
        'event.message': 'Testing enhanced observability',
        'event.severity': 'info'
      });
      console.log('✅ Enhanced span event added');

      // Simulate some work
      await new Promise(resolve => setTimeout(resolve, 100));
    });
    console.log('✅ Enhanced span completed successfully');

    // Test enhanced metrics
    console.log('\n3. Testing enhanced metrics...');
    const commonMetrics = enhancedOpenTelemetryService.getCommonMetrics();
    
    if (commonMetrics) {
      // Test HTTP metrics
      enhancedOpenTelemetryService.recordHttpRequest('POST', '/auth/login', 200, 150);
      enhancedOpenTelemetryService.recordHttpRequest('GET', '/health', 200, 50);
      enhancedOpenTelemetryService.recordHttpRequest('POST', '/auth/login', 401, 200);
      console.log('✅ HTTP metrics recorded');

      // Test Auth metrics
      enhancedOpenTelemetryService.recordAuthLoginAttempt('password', true);
      enhancedOpenTelemetryService.recordAuthLoginAttempt('password', false);
      enhancedOpenTelemetryService.recordAuthTokenValidation(true);
      enhancedOpenTelemetryService.recordAuthTokenRefresh();
      console.log('✅ Auth metrics recorded');

      // Test Database metrics
      enhancedOpenTelemetryService.recordDbQuery('SELECT * FROM users', 25, true);
      enhancedOpenTelemetryService.recordDbQuery('INSERT INTO users', 45, true);
      enhancedOpenTelemetryService.recordDbQuery('UPDATE users SET', 30, false);
      console.log('✅ Database metrics recorded');

      // Test System metrics
      enhancedOpenTelemetryService.recordMemoryUsage();
      console.log('✅ System metrics recorded');
    } else {
      console.log('⚠️ Common metrics not available');
    }

    // Test individual metric creation
    console.log('\n4. Testing individual metric creation...');
    const customCounter = enhancedOpenTelemetryService.createCounter('custom_operations_total', 'Total custom operations');
    const customHistogram = enhancedOpenTelemetryService.createHistogram('custom_duration_ms', 'Custom operation duration');
    const customGauge = enhancedOpenTelemetryService.createGauge('custom_active_items', 'Number of active custom items');

    customCounter.add(1, { operation: 'test', status: 'success' });
    customHistogram.record(100, { operation: 'test' });
    customGauge.add(5, { type: 'test' });
    console.log('✅ Custom metrics created and recorded');

    // Test Pino Logger
    console.log('\n5. Testing Pino Logger...');
    const logger = new PinoLogger();
    
    logger.info('Enhanced observability test started', {
      testId: 'enhanced-obs-test-001',
      timestamp: new Date().toISOString(),
      environment: 'test'
    });

    logger.warn('This is a test warning', {
      warningType: 'test',
      severity: 'medium'
    });

    logger.error('This is a test error', new Error('Test error for observability'), {
      errorType: 'test',
      context: 'enhanced-observability-test'
    });

    // Test child logger
    const childLogger = logger.child({ 
      operation: 'enhanced-test-operation',
      userId: 'test-user-123'
    });
    
    childLogger.info('Child logger test', {
      step: 'final',
      result: 'success'
    });

    console.log('✅ Pino Logger tests completed');

    // Test correlation between tracing and logging
    console.log('\n6. Testing trace-log correlation...');
    await enhancedOpenTelemetryService.withSpan('correlation-test', async () => {
      const currentTraceId = enhancedOpenTelemetryService.getCurrentTraceId();
      const currentSpanId = enhancedOpenTelemetryService.getCurrentSpanId();
      
      logger.info('Logging within trace context', {
        traceId: currentTraceId,
        spanId: currentSpanId,
        correlationTest: true
      });
      
      console.log(`✅ Trace-Log correlation: traceId=${currentTraceId}, spanId=${currentSpanId}`);
    });

    console.log('\n🎉 All Enhanced Observability tests completed successfully!');

  } catch (error) {
    console.error('❌ Enhanced Observability test failed:', error);
    throw error;
  }
}

// Run the test
testEnhancedObservability().catch(error => {
  console.error('❌ Test suite failed:', error);
  process.exit(1);
});
