export interface AppConfig {
  app: {
    name: string;
    version: string;
    description: string;
    environment: string;
  };
  server: {
    port: number;
    hostname: string;
  };
  cors: {
    origins: string[];
  };
  docs: {
    title: string;
    description: string;
    version: string;
    contact: {
      name: string;
      email: string;
      url: string;
    };
    license: {
      name: string;
      url: string;
    };
  };
  apis: {
    auth: {
      name: string;
      url: string;
      specUrl: string;
      description: string;
    };
    // Future APIs can be added here
    // api: { ... }
    // worker: { ... }
  };
}

export function loadConfig(): AppConfig {
  return {
    app: {
      name: 'TS Template 2025 - Documentation Gateway',
      version: process.env.SERVICE_VERSION || '1.0.0',
      description: 'Centralized API Documentation Gateway for all microservices',
      environment: process.env.NODE_ENV || 'development'
    },
    server: {
      port: parseInt(process.env.DOCS_PORT || '3001'),
      hostname: process.env.DOCS_HOSTNAME || 'localhost'
    },
    cors: {
      origins: process.env.CORS_ORIGINS?.split(',') || [
        'http://localhost:3000',
        'http://localhost:3001',
        'http://localhost:3333',
        'http://localhost:8080'
      ]
    },
    docs: {
      title: 'TS Template 2025 - API Documentation Gateway',
      description: 'Centralized API Documentation Gateway for all microservices in the TS Template 2025 project',
      version: '1.0.0',
      contact: {
        name: 'TS Template 2025 Team',
        email: 'team@ts-template-2025.com',
        url: 'https://github.com/ts-template-2025/ts-template-2025'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    apis: {
      auth: {
        name: 'Authentication Service',
        url: process.env.AUTH_SERVICE_URL || 'http://localhost:3333',
        specUrl: process.env.AUTH_SPEC_URL || '/static/api-specs/auth.json',
        description: 'Authentication and authorization service with PQC security'
      }
    }
  };
}
