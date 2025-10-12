import { NodeTracerProvider } from '@opentelemetry/sdk-trace-node';
import { SimpleSpanProcessor, BatchSpanProcessor } from '@opentelemetry/sdk-trace-base';
import { ConsoleSpanExporter } from '@opentelemetry/sdk-trace-base';
import { Resource } from '@opentelemetry/resources';
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions';
import { trace } from '@opentelemetry/api';

export interface TracingConfig {
  serviceName: string;
  serviceVersion: string;
  environment: string;
  enableConsoleExporter?: boolean;
  enableFileExporter?: boolean;
  filePath?: string;
  batchProcessing?: boolean;
}

export class TracingService {
  private provider: NodeTracerProvider;
  private isInitialized = false;

  constructor(private config: TracingConfig) {
    this.initialize();
  }

  private initialize(): void {
    if (this.isInitialized) {
      return;
    }

    try {
      // Create resource
      const resource = new Resource({
        [SemanticResourceAttributes.SERVICE_NAME]: this.config.serviceName,
        [SemanticResourceAttributes.SERVICE_VERSION]: this.config.serviceVersion,
        [SemanticResourceAttributes.DEPLOYMENT_ENVIRONMENT]: this.config.environment,
      });

      // Create tracer provider
      this.provider = new NodeTracerProvider({
        resource,
      });

      // Add span processors
      if (this.config.enableConsoleExporter) {
        const consoleExporter = new ConsoleSpanExporter();
        const processor = this.config.batchProcessing 
          ? new BatchSpanProcessor(consoleExporter)
          : new SimpleSpanProcessor(consoleExporter);
        this.provider.addSpanProcessor(processor);
      }

      // File exporter removed - not available in current OpenTelemetry version
      // if (this.config.enableFileExporter && this.config.filePath) {
      //   const fileExporter = new FileSpanExporter(this.config.filePath);
      //   const processor = this.config.batchProcessing 
      //     ? new BatchSpanProcessor(fileExporter)
      //     : new SimpleSpanProcessor(fileExporter);
      //   this.provider.addSpanProcessor(processor);
      // }

      // Register the provider
      this.provider.register();

      this.isInitialized = true;
      console.log(`✅ OpenTelemetry tracing initialized for ${this.config.serviceName}`);
    } catch (error) {
      console.error('❌ Failed to initialize OpenTelemetry tracing:', error);
      throw error;
    }
  }

  getTracer(name: string, version?: string) {
    return trace.getTracer(name, version);
  }

  isReady(): boolean {
    return this.isInitialized;
  }

  shutdown(): Promise<void> {
    if (this.provider) {
      return this.provider.shutdown();
    }
    return Promise.resolve();
  }
}

// Default configuration
export const defaultTracingConfig: TracingConfig = {
  serviceName: process.env.OTEL_SERVICE_NAME || 'auth-service',
  serviceVersion: process.env.OTEL_SERVICE_VERSION || '1.0.0',
  environment: process.env.NODE_ENV || 'development',
  enableConsoleExporter: process.env.NODE_ENV === 'development',
  enableFileExporter: process.env.NODE_ENV === 'production',
  filePath: process.env.OTEL_TRACES_FILE_PATH || './traces.json',
  batchProcessing: process.env.OTEL_BATCH_PROCESSING === 'true',
};

// Singleton instance
let tracingService: TracingService | null = null;

export function initializeTracing(config?: Partial<TracingConfig>): TracingService {
  if (!tracingService) {
    const finalConfig = { ...defaultTracingConfig, ...config };
    tracingService = new TracingService(finalConfig);
  }
  return tracingService;
}

export function getTracingService(): TracingService | null {
  return tracingService;
}
