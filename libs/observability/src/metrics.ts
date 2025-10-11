import { metrics, Meter } from '@opentelemetry/api';
import { MeterProvider, PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { ConsoleMetricExporter } from '@opentelemetry/sdk-metrics';
import { Resource } from '@opentelemetry/resources';
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions';

export interface MetricsConfig {
  serviceName: string;
  serviceVersion: string;
  environment: string;
  enableConsoleExporter?: boolean;
  exportInterval?: number;
}

export interface MetricInstrument {
  name: string;
  description?: string;
  unit?: string;
}

export class MetricsService {
  private meterProvider: MeterProvider;
  private meter: Meter;
  private isInitialized = false;

  constructor(private config: MetricsConfig) {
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

      // Create meter provider
      this.meterProvider = new MeterProvider({
        resource,
        readers: this.config.enableConsoleExporter ? [
          new PeriodicExportingMetricReader({
            exporter: new ConsoleMetricExporter(),
            exportIntervalMillis: this.config.exportInterval || 10000,
          })
        ] : [],
      });

      // Set global meter provider
      metrics.setGlobalMeterProvider(this.meterProvider);

      // Create meter
      this.meter = metrics.getMeter(this.config.serviceName, this.config.serviceVersion);

      this.isInitialized = true;
      console.log(`✅ OpenTelemetry metrics initialized for ${this.config.serviceName}`);
    } catch (error) {
      console.error('❌ Failed to initialize OpenTelemetry metrics:', error);
      throw error;
    }
  }

  createCounter(name: string, description?: string, unit?: string) {
    return this.meter.createCounter(name, {
      description,
      unit,
    });
  }

  createHistogram(name: string, description?: string, unit?: string) {
    return this.meter.createHistogram(name, {
      description,
      unit,
    });
  }

  createGauge(name: string, description?: string, unit?: string) {
    return this.meter.createUpDownCounter(name, {
      description,
      unit,
    });
  }

  createObservableGauge(name: string, description?: string, unit?: string) {
    return this.meter.createObservableGauge(name, {
      description,
      unit,
    });
  }

  isReady(): boolean {
    return this.isInitialized;
  }

  shutdown(): Promise<void> {
    if (this.meterProvider) {
      return this.meterProvider.shutdown();
    }
    return Promise.resolve();
  }
}

// Default configuration
export const defaultMetricsConfig: MetricsConfig = {
  serviceName: process.env.OTEL_SERVICE_NAME || 'auth-service',
  serviceVersion: process.env.OTEL_SERVICE_VERSION || '1.0.0',
  environment: process.env.NODE_ENV || 'development',
  enableConsoleExporter: process.env.NODE_ENV === 'development',
  exportInterval: parseInt(process.env.OTEL_METRICS_EXPORT_INTERVAL || '10000'),
};

// Singleton instance
let metricsService: MetricsService | null = null;

export function initializeMetrics(config?: Partial<MetricsConfig>): MetricsService {
  if (!metricsService) {
    const finalConfig = { ...defaultMetricsConfig, ...config };
    metricsService = new MetricsService(finalConfig);
  }
  return metricsService;
}

export function getMetricsService(): MetricsService | null {
  return metricsService;
}

// Predefined metrics for common use cases
export class CommonMetrics {
  private metricsService: MetricsService;

  // HTTP metrics
  public httpRequestsTotal: any;
  public httpRequestDuration: any;
  public httpActiveConnections: any;
  public httpErrorsTotal: any;

  // Auth metrics
  public authLoginAttempts: any;
  public authLoginSuccess: any;
  public authLoginFailures: any;
  public authTokenValidations: any;
  public authTokenRefresh: any;

  // Database metrics
  public dbConnectionsActive: any;
  public dbQueriesTotal: any;
  public dbQueryDuration: any;
  public dbErrorsTotal: any;

  // System metrics
  public memoryUsage: any;
  public cpuUsage: any;
  public gcDuration: any;

  constructor(metricsService: MetricsService) {
    this.metricsService = metricsService;
    this.initializeMetrics();
  }

  private initializeMetrics(): void {
    // HTTP metrics
    this.httpRequestsTotal = this.metricsService.createCounter(
      'http_requests_total',
      'Total number of HTTP requests',
      'requests'
    );

    this.httpRequestDuration = this.metricsService.createHistogram(
      'http_request_duration_ms',
      'HTTP request duration in milliseconds',
      'ms'
    );

    this.httpActiveConnections = this.metricsService.createGauge(
      'http_active_connections',
      'Number of active HTTP connections',
      'connections'
    );

    this.httpErrorsTotal = this.metricsService.createCounter(
      'http_errors_total',
      'Total number of HTTP errors',
      'errors'
    );

    // Auth metrics
    this.authLoginAttempts = this.metricsService.createCounter(
      'auth_login_attempts_total',
      'Total number of login attempts',
      'attempts'
    );

    this.authLoginSuccess = this.metricsService.createCounter(
      'auth_login_success_total',
      'Total number of successful logins',
      'logins'
    );

    this.authLoginFailures = this.metricsService.createCounter(
      'auth_login_failures_total',
      'Total number of failed logins',
      'failures'
    );

    this.authTokenValidations = this.metricsService.createCounter(
      'auth_token_validations_total',
      'Total number of token validations',
      'validations'
    );

    this.authTokenRefresh = this.metricsService.createCounter(
      'auth_token_refresh_total',
      'Total number of token refreshes',
      'refreshes'
    );

    // Database metrics
    this.dbConnectionsActive = this.metricsService.createGauge(
      'db_connections_active',
      'Number of active database connections',
      'connections'
    );

    this.dbQueriesTotal = this.metricsService.createCounter(
      'db_queries_total',
      'Total number of database queries',
      'queries'
    );

    this.dbQueryDuration = this.metricsService.createHistogram(
      'db_query_duration_ms',
      'Database query duration in milliseconds',
      'ms'
    );

    this.dbErrorsTotal = this.metricsService.createCounter(
      'db_errors_total',
      'Total number of database errors',
      'errors'
    );

    // System metrics
    this.memoryUsage = this.metricsService.createObservableGauge(
      'memory_usage_bytes',
      'Memory usage in bytes',
      'bytes'
    );

    this.cpuUsage = this.metricsService.createObservableGauge(
      'cpu_usage_percent',
      'CPU usage percentage',
      'percent'
    );

    this.gcDuration = this.metricsService.createHistogram(
      'gc_duration_ms',
      'Garbage collection duration in milliseconds',
      'ms'
    );
  }
}

// Singleton instance
let commonMetrics: CommonMetrics | null = null;

export function initializeCommonMetrics(metricsService: MetricsService): CommonMetrics {
  if (!commonMetrics) {
    commonMetrics = new CommonMetrics(metricsService);
  }
  return commonMetrics;
}

export function getCommonMetrics(): CommonMetrics | null {
  return commonMetrics;
}
