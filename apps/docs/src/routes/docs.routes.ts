import { Elysia } from 'elysia';
import { loadConfig } from '../config/app.config';
import { ServicesRegistry } from '../config/services.registry';

const config = loadConfig();
const servicesRegistry = ServicesRegistry.getInstance();

// Helper function to get service icons
function getServiceIcon(category: string): string {
  const icons: Record<string, string> = {
    'auth': '🔐',
    'api': '🚀',
    'worker': '⚙️',
    'analytics': '📊',
    'notification': '📢'
  };
  return icons[category] || '🔧';
}

export const docsRoutes = new Elysia({ prefix: '/docs' })
  // Main documentation gateway page
  .get('/', ({ set }) => {
    const services = servicesRegistry.getAllServices();
    const stats = servicesRegistry.getServiceStats();
    
    set.headers['content-type'] = 'text/html';
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${config.docs.title} - API Gateway</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
        }
        .container {
            max-width: 1400px;
            margin: 0 auto;
            background: white;
            border-radius: 12px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.1);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
            color: white;
            padding: 40px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 2.5rem;
            font-weight: 300;
        }
        .header p {
            margin: 10px 0 0 0;
            opacity: 0.9;
            font-size: 1.1rem;
        }
        .stats {
            display: flex;
            justify-content: center;
            gap: 20px;
            margin-top: 20px;
            flex-wrap: wrap;
        }
        .stat-item {
            background: rgba(255,255,255,0.1);
            padding: 10px 20px;
            border-radius: 20px;
            font-size: 0.9rem;
        }
        .content {
            padding: 40px;
        }
        .services {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
            gap: 30px;
            margin-top: 30px;
        }
        .service-card {
            border: 1px solid #e1e8ed;
            border-radius: 12px;
            padding: 25px;
            transition: all 0.3s ease;
            text-decoration: none;
            color: inherit;
            display: block;
            position: relative;
        }
        .service-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 25px rgba(0,0,0,0.1);
            border-color: #667eea;
        }
        .service-card h3 {
            margin: 0 0 10px 0;
            color: #2c3e50;
            font-size: 1.3rem;
        }
        .service-card p {
            margin: 0 0 15px 0;
            color: #7f8c8d;
            line-height: 1.5;
        }
        .service-card .status {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 0.8rem;
            font-weight: 500;
            text-transform: uppercase;
        }
        .status.active {
            background: #d4edda;
            color: #155724;
        }
        .status.development {
            background: #fff3cd;
            color: #856404;
        }
        .status.maintenance {
            background: #f8d7da;
            color: #721c24;
        }
        .status.deprecated {
            background: #e2e3e5;
            color: #383d41;
        }
        .service-tags {
            margin-top: 10px;
        }
        .tag {
            display: inline-block;
            background: #f8f9fa;
            color: #6c757d;
            padding: 2px 8px;
            border-radius: 12px;
            font-size: 0.7rem;
            margin: 2px;
        }
        .footer {
            background: #f8f9fa;
            padding: 30px 40px;
            text-align: center;
            color: #6c757d;
            border-top: 1px solid #e9ecef;
        }
        .footer a {
            color: #667eea;
            text-decoration: none;
        }
        .footer a:hover {
            text-decoration: underline;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🚀 ${config.docs.title}</h1>
            <p>Centralized API Documentation Gateway for all microservices</p>
            <div class="stats">
                <div class="stat-item">📊 Total: ${stats.total}</div>
                <div class="stat-item">✅ Active: ${stats.active}</div>
                <div class="stat-item">🔧 Development: ${stats.development}</div>
                <div class="stat-item">⚠️ Maintenance: ${stats.maintenance}</div>
            </div>
        </div>
        
        <div class="content">
            <h2>Available Services</h2>
            <div class="services">
                ${services.map(service => `
                    <a href="/docs/${service.id}" class="service-card">
                        <h3>${getServiceIcon(service.category)} ${service.name}</h3>
                        <p>${service.description}</p>
                        <span class="status ${service.status}">${service.status}</span>
                        <div class="service-tags">
                            ${service.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                        </div>
                    </a>
                `).join('')}
            </div>
        </div>
        
        <div class="footer">
            <p>
                <strong>${config.docs.contact.name}</strong> | 
                <a href="mailto:${config.docs.contact.email}">${config.docs.contact.email}</a> | 
                <a href="${config.docs.contact.url}">GitHub</a>
            </p>
            <p>Licensed under <a href="${config.docs.license.url}">${config.docs.license.name}</a></p>
        </div>
    </div>
</body>
</html>
    `;
  })
  
  // Services registry API endpoint (must come before /:serviceId)
  .get('/registry/services', () => {
    return {
      services: servicesRegistry.getAllServices(),
      stats: servicesRegistry.getServiceStats()
    };
  })
  
  // Service health check endpoint
  .get('/registry/services/:serviceId/health', async ({ params }) => {
    const { serviceId } = params;
    const service = servicesRegistry.getService(serviceId);
    
    if (!service) {
      return {
        status: 'not_found',
        service: serviceId,
        timestamp: new Date().toISOString()
      };
    }
    
    if (!service.healthCheckUrl) {
      return {
        status: 'no_health_check',
        service: serviceId,
        timestamp: new Date().toISOString()
      };
    }
    
    try {
      const healthUrl = `${service.baseUrl}${service.healthCheckUrl}`;
      const response = await fetch(healthUrl, { 
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        signal: AbortSignal.timeout(5000) // 5 second timeout
      });
      
      if (response.ok) {
        const healthData = await response.json();
        return {
          status: 'healthy',
          service: serviceId,
          timestamp: new Date().toISOString(),
          data: healthData
        };
      } else {
        return {
          status: 'unhealthy',
          service: serviceId,
          timestamp: new Date().toISOString(),
          httpStatus: response.status
        };
      }
    } catch (error) {
      return {
        status: 'unreachable',
        service: serviceId,
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  })
  
  // Dynamic service documentation endpoint
  .get('/:serviceId', ({ params, set }) => {
    const { serviceId } = params;
    const service = servicesRegistry.getService(serviceId);
    
    if (!service) {
      set.status = 404;
      return {
        error: 'Service not found',
        availableServices: servicesRegistry.getAllServices().map(s => s.id)
      };
    }
    
    set.headers['content-type'] = 'text/html';
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${service.name} - ${config.docs.title}</title>
    <script id="api-reference" data-url="${service.specUrl}"></script>
    <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>
    <style>
        body {
            margin: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        .scalar-api-reference {
            --scalar-color-1: #667eea;
            --scalar-color-2: #764ba2;
            --scalar-color-3: #f093fb;
        }
        .service-header {
            background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
            color: white;
            padding: 20px;
            text-align: center;
        }
        .service-header h1 {
            margin: 0;
            font-size: 1.8rem;
            font-weight: 300;
        }
        .service-header p {
            margin: 10px 0 0 0;
            opacity: 0.9;
            font-size: 1rem;
        }
        .service-info {
            background: #f8f9fa;
            padding: 15px 20px;
            border-bottom: 1px solid #e9ecef;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 10px;
        }
        .service-status {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 0.8rem;
            font-weight: 500;
            text-transform: uppercase;
        }
        .service-status.active {
            background: #d4edda;
            color: #155724;
        }
        .service-status.development {
            background: #fff3cd;
            color: #856404;
        }
        .service-status.maintenance {
            background: #f8d7da;
            color: #721c24;
        }
        .service-status.deprecated {
            background: #e2e3e5;
            color: #383d41;
        }
        .back-link {
            color: #667eea;
            text-decoration: none;
            font-size: 0.9rem;
        }
        .back-link:hover {
            text-decoration: underline;
        }
    </style>
</head>
<body>
    <div class="service-header">
        <h1>${getServiceIcon(service.category)} ${service.name}</h1>
        <p>${service.description}</p>
    </div>
    <div class="service-info">
        <div>
            <a href="/docs" class="back-link">← Back to Services</a>
        </div>
        <div>
            <span class="service-status ${service.status}">${service.status}</span>
            <span style="margin-left: 10px; color: #6c757d; font-size: 0.9rem;">v${service.version}</span>
        </div>
    </div>
    <div id="api-reference"></div>
</body>
</html>
    `;
  })
  
  // Dynamic API specification endpoint
  .get('/specs/:serviceId', ({ params, set }) => {
    const { serviceId } = params;
    const service = servicesRegistry.getService(serviceId);
    
    if (!service) {
      set.status = 404;
      return {
        error: 'Service not found',
        availableServices: servicesRegistry.getAllServices().map(s => s.id)
      };
    }
    
    try {
      const fs = require('fs');
      const path = require('path');
      const specPath = path.join(process.cwd(), 'public', 'api-specs', `${serviceId}.json`);
      const specContent = fs.readFileSync(specPath, 'utf8');
      return JSON.parse(specContent);
    } catch (error) {
      set.status = 500;
      return {
        error: 'Failed to load API specification',
        message: error instanceof Error ? error.message : 'Unknown error',
        service: serviceId
      };
    }
  });
