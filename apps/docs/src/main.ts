import { Elysia } from 'elysia';
import { staticPlugin } from '@elysiajs/static';
import { readFileSync } from 'fs';
import { join } from 'path';

const app = new Elysia({ name: 'swagger-docs' })
  // Serve static files (OpenAPI specs)
  .use(staticPlugin({
    assets: 'public',
    prefix: '/static'
  }))
  
  // Health check
  .get('/health', () => ({
    status: 'healthy',
    service: 'swagger-docs',
    timestamp: new Date().toISOString()
  }))
  
  // List available API specs
  .get('/specs', () => {
    // Return static list of available specs
    return {
      specs: [
        {
          name: 'Authentication Service',
          version: '1.0.0',
          description: 'Authentication and authorization service with PQC security',
          url: '/static/api-specs/auth.json',
          swaggerUrl: '/swagger/auth'
        },
        {
          name: 'API Service',
          version: '1.0.0',
          description: 'Main API service',
          url: '/static/api-specs/api.json',
          swaggerUrl: '/swagger/api'
        },
        {
          name: 'Worker Service',
          version: '1.0.0',
          description: 'Background worker service',
          url: '/static/api-specs/worker.json',
          swaggerUrl: '/swagger/worker'
        }
      ]
    };
  })
  
  // Swagger UI for specific API
  .get('/swagger/:api', ({ params, set }) => {
    const { api } = params;
    const specUrl = `/static/api-specs/${api}.json`;
    
    set.headers['content-type'] = 'text/html';
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Swagger UI - ${api}</title>
    <link rel="stylesheet" type="text/css" href="https://unpkg.com/swagger-ui-dist@5.9.0/swagger-ui.css" />
    <style>
        html { box-sizing: border-box; overflow: -moz-scrollbars-vertical; overflow-y: scroll; }
        *, *:before, *:after { box-sizing: inherit; }
        body { margin:0; background: #fafafa; }
        .swagger-ui .topbar { display: none; }
        .swagger-ui .info .title { color: #3b4151; }
    </style>
</head>
<body>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5.9.0/swagger-ui-bundle.js"></script>
    <script src="https://unpkg.com/swagger-ui-dist@5.9.0/swagger-ui-standalone-preset.js"></script>
    <script>
        window.onload = function() {
            const ui = SwaggerUIBundle({
                url: '${specUrl}',
                dom_id: '#swagger-ui',
                deepLinking: true,
                presets: [
                    SwaggerUIBundle.presets.apis,
                    SwaggerUIStandalonePreset
                ],
                plugins: [
                    SwaggerUIBundle.plugins.DownloadUrl
                ],
                layout: "StandaloneLayout",
                tryItOutEnabled: true,
                requestInterceptor: (request) => {
                    // Add any custom headers or modifications here
                    return request;
                }
            });
        };
    </script>
</body>
</html>`;
  })
  
  // Main docs page - list all APIs
  .get('/', ({ set }) => {
    set.headers['content-type'] = 'text/html';
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>API Documentation</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 40px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
        }
        .container {
            max-width: 800px;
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
        .content {
            padding: 40px;
        }
        .api-list {
            display: grid;
            gap: 20px;
        }
        .api-item {
            border: 1px solid #e1e8ed;
            border-radius: 8px;
            padding: 20px;
            transition: all 0.3s ease;
            text-decoration: none;
            color: inherit;
            display: block;
        }
        .api-item:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(0,0,0,0.1);
            border-color: #667eea;
        }
        .api-item h3 {
            margin: 0 0 10px 0;
            color: #2c3e50;
            font-size: 1.3rem;
        }
        .api-item p {
            margin: 0 0 10px 0;
            color: #7f8c8d;
            line-height: 1.5;
        }
        .api-item .version {
            display: inline-block;
            background: #f8f9fa;
            color: #6c757d;
            padding: 2px 8px;
            border-radius: 12px;
            font-size: 0.8rem;
        }
        .footer {
            background: #f8f9fa;
            padding: 20px 40px;
            text-align: center;
            color: #6c757d;
            border-top: 1px solid #e9ecef;
        }
        .loading {
            text-align: center;
            color: #6c757d;
            font-style: italic;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>📚 API Documentation</h1>
            <p>Swagger UI for all microservices</p>
        </div>
        
        <div class="content">
            <h2>Available APIs</h2>
            <div id="api-list" class="api-list">
                <div class="loading">Loading APIs...</div>
            </div>
        </div>
        
        <div class="footer">
            <p>Pure Swagger UI Documentation Server</p>
        </div>
    </div>
    
    <script>
        fetch('/specs')
            .then(response => response.json())
            .then(data => {
                const apiList = document.getElementById('api-list');
                if (data.specs && data.specs.length > 0) {
                    apiList.innerHTML = data.specs.map(api => \`
                        <a href="\${api.swaggerUrl}" class="api-item">
                            <h3>\${api.name}</h3>
                            <p>\${api.description}</p>
                            <span class="version">v\${api.version}</span>
                        </a>
                    \`).join('');
                } else {
                    apiList.innerHTML = '<div class="loading">No API specifications found</div>';
                }
            })
            .catch(error => {
                document.getElementById('api-list').innerHTML = '<div class="loading">Error loading APIs</div>';
            });
    </script>
</body>
</html>`;
  })
  
  // Error handling
  .onError(({ error, set }) => {
    console.error('Swagger docs error:', error);
    set.status = 500;
    return {
      error: 'Internal Server Error',
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    };
  });

// Start server
const port = parseInt(process.env['DOCS_PORT'] || '3001');
const hostname = process.env['DOCS_HOSTNAME'] || 'localhost';

const server = app.listen({ port, hostname });

console.log(`🚀 Swagger Docs running on http://${hostname}:${port}`);
console.log(`📚 Main docs: http://${hostname}:${port}/`);
console.log(`🔍 Health check: http://${hostname}:${port}/health`);

export default app;