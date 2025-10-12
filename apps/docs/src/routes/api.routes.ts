import { Elysia } from 'elysia';
import { loadConfig } from '../config/app.config';

const config = loadConfig();

export const apiRoutes = new Elysia({ prefix: '/api' })
  // Get all available APIs
  .get('/services', () => {
    return {
      services: Object.entries(config.apis).map(([key, api]) => ({
        id: key,
        name: api.name,
        url: api.url,
        specUrl: api.specUrl,
        description: api.description,
        status: 'active' // In a real implementation, you'd check actual service health
      })),
      total: Object.keys(config.apis).length,
      timestamp: new Date().toISOString()
    };
  })
  
  // Get specific service info
  .get('/services/:serviceId', ({ params, set }) => {
    const { serviceId } = params;
    const service = config.apis[serviceId as keyof typeof config.apis];
    
    if (!service) {
      set.status = 404;
      return {
        error: 'Service not found',
        availableServices: Object.keys(config.apis)
      };
    }
    
    return {
      id: serviceId,
      ...service,
      status: 'active',
      lastChecked: new Date().toISOString()
    };
  })
  
  // Health check for all services
  .get('/health', async () => {
    const healthChecks = await Promise.allSettled(
      Object.entries(config.apis).map(async ([key, api]) => {
        try {
          const response = await fetch(`${api.url}/health`, {
            method: 'GET',
            timeout: 5000
          });
          
          if (response.ok) {
            const data = await response.json();
            return {
              service: key,
              status: 'healthy',
              data
            };
          } else {
            return {
              service: key,
              status: 'unhealthy',
              error: `HTTP ${response.status}`
            };
          }
        } catch (error) {
          return {
            service: key,
            status: 'unreachable',
            error: error.message
          };
        }
      })
    );
    
    const results = healthChecks.map((result, index) => {
      if (result.status === 'fulfilled') {
        return result.value;
      } else {
        return {
          service: Object.keys(config.apis)[index],
          status: 'error',
          error: result.reason?.message || 'Unknown error'
        };
      }
    });
    
    const healthyServices = results.filter(r => r.status === 'healthy').length;
    const totalServices = results.length;
    
    return {
      overall: healthyServices === totalServices ? 'healthy' : 'degraded',
      services: results,
      summary: {
        total: totalServices,
        healthy: healthyServices,
        unhealthy: totalServices - healthyServices
      },
      timestamp: new Date().toISOString()
    };
  })
  
  // Get consolidated OpenAPI spec
  .get('/specs/consolidated', async () => {
    try {
      // Fetch all service specs
      const specs = await Promise.allSettled(
        Object.entries(config.apis).map(async ([key, api]) => {
          const response = await fetch(api.specUrl);
          if (response.ok) {
            const spec = await response.json();
            return { service: key, spec };
          }
          throw new Error(`Failed to fetch spec for ${key}`);
        })
      );
      
      // Consolidate specs
      const consolidatedSpec = {
        openapi: '3.0.0',
        info: {
          title: config.docs.title,
          description: config.docs.description,
          version: config.docs.version,
          contact: config.docs.contact,
          license: config.docs.license
        },
        servers: Object.values(config.apis).map(api => ({
          url: api.url,
          description: api.description
        })),
        paths: {},
        components: {
          schemas: {},
          securitySchemes: {}
        },
        tags: []
      };
      
      // Merge specs
      specs.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          const { service, spec } = result.value;
          
          // Add service prefix to paths
          Object.entries(spec.paths || {}).forEach(([path, pathItem]) => {
            const prefixedPath = `/${service}${path}`;
            consolidatedSpec.paths[prefixedPath] = pathItem;
          });
          
          // Merge components
          if (spec.components?.schemas) {
            Object.assign(consolidatedSpec.components.schemas, spec.components.schemas);
          }
          
          if (spec.components?.securitySchemes) {
            Object.assign(consolidatedSpec.components.securitySchemes, spec.components.securitySchemes);
          }
          
          // Add service tag
          consolidatedSpec.tags.push({
            name: service,
            description: config.apis[service as keyof typeof config.apis]?.description
          });
        }
      });
      
      return consolidatedSpec;
    } catch (error) {
      return {
        error: 'Failed to consolidate API specifications',
        message: error.message,
        timestamp: new Date().toISOString()
      };
    }
  });
