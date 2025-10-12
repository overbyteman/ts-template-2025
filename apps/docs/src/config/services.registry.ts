export interface ServiceConfig {
  id: string;
  name: string;
  description: string;
  version: string;
  baseUrl: string;
  specUrl: string;
  status: 'active' | 'development' | 'maintenance' | 'deprecated';
  tags: string[];
  category: 'auth' | 'api' | 'worker' | 'analytics' | 'notification';
  healthCheckUrl?: string;
  documentation?: {
    contact?: {
      name: string;
      email: string;
      url: string;
    };
    license?: {
      name: string;
      url: string;
    };
  };
}

export class ServicesRegistry {
  private static instance: ServicesRegistry;
  private services: Map<string, ServiceConfig> = new Map();

  private constructor() {
    this.initializeServices();
  }

  public static getInstance(): ServicesRegistry {
    if (!ServicesRegistry.instance) {
      ServicesRegistry.instance = new ServicesRegistry();
    }
    return ServicesRegistry.instance;
  }

  private initializeServices(): void {
    // Auth Service
    this.registerService({
      id: 'auth',
      name: 'Authentication Service',
      description: 'Complete authentication and authorization system with Post-Quantum Cryptography (PQC) security, mTLS, and advanced audit logging',
      version: '1.0.0',
      baseUrl: process.env.AUTH_SERVICE_URL || 'http://localhost:3333',
      specUrl: '/static/api-specs/auth.json',
      status: 'active',
      tags: ['authentication', 'authorization', 'security', 'jwt', 'pqc', 'mtls'],
      category: 'auth',
      healthCheckUrl: '/health',
      documentation: {
        contact: {
          name: 'Auth Team',
          email: 'auth@ts-template-2025.com',
          url: 'https://github.com/ts-template-2025/auth-service'
        },
        license: {
          name: 'MIT',
          url: 'https://opensource.org/licenses/MIT'
        }
      }
    });

    // API Service (placeholder for future)
    this.registerService({
      id: 'api',
      name: 'Main API Service',
      description: 'Core business logic and data management API service',
      version: '0.0.1',
      baseUrl: process.env.API_SERVICE_URL || 'http://localhost:3000',
      specUrl: '/static/api-specs/api.json',
      status: 'development',
      tags: ['api', 'business-logic', 'data-management'],
      category: 'api',
      healthCheckUrl: '/health',
      documentation: {
        contact: {
          name: 'API Team',
          email: 'api@ts-template-2025.com',
          url: 'https://github.com/ts-template-2025/api-service'
        },
        license: {
          name: 'MIT',
          url: 'https://opensource.org/licenses/MIT'
        }
      }
    });

    // Worker Service (placeholder for future)
    this.registerService({
      id: 'worker',
      name: 'Background Worker Service',
      description: 'Background job processing and task queue management',
      version: '0.0.1',
      baseUrl: process.env.WORKER_SERVICE_URL || 'http://localhost:3002',
      specUrl: '/static/api-specs/worker.json',
      status: 'development',
      tags: ['worker', 'background-jobs', 'queue', 'processing'],
      category: 'worker',
      healthCheckUrl: '/health',
      documentation: {
        contact: {
          name: 'Worker Team',
          email: 'worker@ts-template-2025.com',
          url: 'https://github.com/ts-template-2025/worker-service'
        },
        license: {
          name: 'MIT',
          url: 'https://opensource.org/licenses/MIT'
        }
      }
    });
  }

  public registerService(service: ServiceConfig): void {
    this.services.set(service.id, service);
  }

  public getService(serviceId: string): ServiceConfig | undefined {
    return this.services.get(serviceId);
  }

  public getAllServices(): ServiceConfig[] {
    return Array.from(this.services.values());
  }

  public getServicesByCategory(category: string): ServiceConfig[] {
    return this.getAllServices().filter(service => service.category === category);
  }

  public getActiveServices(): ServiceConfig[] {
    return this.getAllServices().filter(service => service.status === 'active');
  }

  public getServicesByStatus(status: string): ServiceConfig[] {
    return this.getAllServices().filter(service => service.status === status);
  }

  public updateServiceStatus(serviceId: string, status: ServiceConfig['status']): boolean {
    const service = this.services.get(serviceId);
    if (service) {
      service.status = status;
      return true;
    }
    return false;
  }

  public getServiceStats(): {
    total: number;
    active: number;
    development: number;
    maintenance: number;
    deprecated: number;
    byCategory: Record<string, number>;
  } {
    const services = this.getAllServices();
    const stats = {
      total: services.length,
      active: 0,
      development: 0,
      maintenance: 0,
      deprecated: 0,
      byCategory: {} as Record<string, number>
    };

    services.forEach(service => {
      stats[service.status]++;
      stats.byCategory[service.category] = (stats.byCategory[service.category] || 0) + 1;
    });

    return stats;
  }
}
