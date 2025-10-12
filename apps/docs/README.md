# 📚 Docs Service

Centralized API documentation service for the TS Template 2025 project using Scalar.

## 🚀 Features

- **Centralized Documentation**: Single point of access for all microservice APIs
- **Scalar Integration**: Beautiful, interactive API documentation
- **Multi-Service Support**: Document multiple services from one interface
- **Health Monitoring**: Real-time health checks for all services
- **Consolidated Specs**: Combined OpenAPI specifications
- **Responsive Design**: Works on desktop and mobile devices

## 🏗️ Architecture

```
apps/docs/
├── src/
│   ├── main.ts              # Main application entry point
│   ├── config/
│   │   └── app.config.ts    # Application configuration
│   ├── routes/
│   │   ├── docs.routes.ts   # Documentation routes
│   │   └── api.routes.ts    # API management routes
│   └── middleware/
│       └── index.ts         # Custom middleware
├── public/
│   └── api-specs/           # Static API specifications
├── package.json
└── README.md
```

## 🛠️ Setup

### Prerequisites

- Bun runtime
- Node.js 18+ (for compatibility)

### Installation

```bash
# Install dependencies
bun install

# Copy environment configuration
cp env.example .env

# Start development server
bun run dev
```

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `DOCS_PORT` | Server port | `3001` |
| `DOCS_HOSTNAME` | Server hostname | `localhost` |
| `SERVICE_VERSION` | Service version | `1.0.0` |
| `CORS_ORIGINS` | Allowed CORS origins | `http://localhost:*` |
| `AUTH_SERVICE_URL` | Auth service URL | `http://localhost:3333` |
| `AUTH_SPEC_URL` | Auth service OpenAPI spec | `http://localhost:3333/openapi.json` |

## 📖 Usage

### Accessing Documentation

- **Main Dashboard**: http://localhost:3001/docs
- **Auth Service API**: http://localhost:3001/docs/auth
- **API Health Check**: http://localhost:3001/api/health
- **Service List**: http://localhost:3001/api/services

### API Endpoints

#### Documentation Routes

- `GET /docs` - Main documentation dashboard
- `GET /docs/auth` - Authentication service documentation
- `GET /docs/specs/:service` - Get specific service OpenAPI spec

#### API Management Routes

- `GET /api/services` - List all available services
- `GET /api/services/:serviceId` - Get specific service info
- `GET /api/health` - Health check for all services
- `GET /api/specs/consolidated` - Get consolidated OpenAPI spec

## 🔧 Configuration

### Adding New Services

1. **Update Configuration** (`src/config/app.config.ts`):
```typescript
apis: {
  auth: { /* existing config */ },
  api: {
    name: 'API Service',
    url: process.env.API_SERVICE_URL || 'http://localhost:3000',
    specUrl: process.env.API_SPEC_URL || 'http://localhost:3000/openapi.json',
    description: 'Main application API service'
  }
}
```

2. **Add Documentation Route** (`src/routes/docs.routes.ts`):
```typescript
.get('/api', ({ set }) => {
  // Return Scalar documentation for API service
})
```

3. **Update Environment Variables**:
```bash
API_SERVICE_URL=http://localhost:3000
API_SPEC_URL=http://localhost:3000/openapi.json
```

### Customizing Scalar Theme

The Scalar documentation can be customized by modifying the CSS variables in `src/routes/docs.routes.ts`:

```css
.scalar-api-reference {
  --scalar-color-1: #667eea;
  --scalar-color-2: #764ba2;
  --scalar-color-3: #f093fb;
}
```

## 🚀 Deployment

### Development

```bash
bun run dev
```

### Production Build

```bash
bun run build
bun run start
```

### Docker

```bash
# Build image
docker build -t ts-template-2025-docs .

# Run container
docker run -p 3001:3001 ts-template-2025-docs
```

## 🔍 Monitoring

### Health Checks

The service provides comprehensive health monitoring:

- **Service Health**: Individual service status
- **Overall Health**: Aggregated health status
- **Response Times**: Performance metrics
- **Error Tracking**: Failed service detection

### Logging

All requests and errors are logged with:
- Timestamp
- HTTP method and URL
- User agent
- Response status
- Error details (in development)

## 🛡️ Security

- **CORS Protection**: Configurable origin restrictions
- **Security Headers**: XSS, CSRF, and content type protection
- **Rate Limiting**: Basic request rate limiting
- **Error Sanitization**: Production error message sanitization

## 📝 Contributing

1. Follow the existing code structure
2. Add proper TypeScript types
3. Update documentation for new features
4. Test with multiple services
5. Ensure responsive design

## 🔗 Related Services

- **Auth Service**: Authentication and authorization
- **API Service**: Main application API (coming soon)
- **Worker Service**: Background job processing (coming soon)

## 📄 License

MIT License - see LICENSE file for details.
