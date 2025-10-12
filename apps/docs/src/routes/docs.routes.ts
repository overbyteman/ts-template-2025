import { Elysia } from 'elysia';
import { loadConfig } from '../config/app.config';

const config = loadConfig();

export const docsRoutes = new Elysia({ prefix: '/docs' })
  // Main documentation page
  .get('/', ({ set }) => {
    set.headers['content-type'] = 'text/html';
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${config.docs.title}</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
        }
        .container {
            max-width: 1200px;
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
        .services {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 30px;
            margin-top: 30px;
        }
        .service-card {
            border: 1px solid #e1e8ed;
            border-radius: 8px;
            padding: 25px;
            transition: all 0.3s ease;
            text-decoration: none;
            color: inherit;
            display: block;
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
            <h1>${config.docs.title}</h1>
            <p>${config.docs.description}</p>
        </div>
        
        <div class="content">
            <h2>Available Services</h2>
            <div class="services">
                <a href="/docs/auth" class="service-card">
                    <h3>🔐 Authentication Service</h3>
                    <p>Complete authentication and authorization system with Post-Quantum Cryptography (PQC) security, mTLS, and advanced audit logging.</p>
                    <span class="status active">Active</span>
                </a>
                
                <div class="service-card">
                    <h3>🚀 API Service</h3>
                    <p>Main application API service (coming soon).</p>
                    <span class="status development">Development</span>
                </div>
                
                <div class="service-card">
                    <h3>⚙️ Worker Service</h3>
                    <p>Background job processing service (coming soon).</p>
                    <span class="status development">Development</span>
                </div>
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
  
  // Auth service documentation
  .get('/auth', ({ set }) => {
    set.headers['content-type'] = 'text/html';
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Authentication Service API - ${config.docs.title}</title>
    <script id="api-reference" data-url="${config.apis.auth.specUrl}"></script>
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
    </style>
</head>
<body>
    <div id="api-reference"></div>
</body>
</html>
    `;
  })
  
  // API specification endpoint
  .get('/specs/:service', ({ params, set }) => {
    const { service } = params;
    
    if (service === 'auth') {
      // Proxy to auth service OpenAPI spec
      return fetch(config.apis.auth.specUrl)
        .then(response => response.json())
        .catch(error => {
          set.status = 500;
          return {
            error: 'Failed to fetch API specification',
            message: error.message,
            service: 'auth'
          };
        });
    }
    
    set.status = 404;
    return {
      error: 'Service not found',
      availableServices: ['auth']
    };
  });
