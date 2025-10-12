# Multi-stage Dockerfile for Auth Service
# Build arguments
ARG NODE_ENV=production
ARG BUILD_TARGET=prod

# Stage 1: Builder
FROM oven/bun:1-alpine AS builder

# Set working directory
WORKDIR /app

# Install system dependencies for building
RUN apk add --no-cache \
    curl \
    ca-certificates \
    git \
    && rm -rf /var/cache/apk/*

# Copy all files
COPY . .

# Install dependencies based on environment
RUN if [ "$NODE_ENV" = "development" ]; then \
        bun install; \
    else \
        bun install --frozen-lockfile; \
    fi

# Build the application using Nx (only for production)
RUN if [ "$BUILD_TARGET" = "prod" ]; then \
        bunx nx build auth --prod; \
    fi

# Stage 2: Runtime
FROM oven/bun:1-alpine AS runtime

# Set working directory
WORKDIR /app

# Install runtime dependencies
RUN apk add --no-cache \
    curl \
    ca-certificates \
    openssl \
    tzdata \
    git \
    && rm -rf /var/cache/apk/*

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S appuser -u 1001 -G nodejs

# Copy application files
COPY --from=builder --chown=appuser:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=appuser:nodejs /app/apps/auth/package.json ./package.json
COPY --from=builder --chown=appuser:nodejs /app/apps/auth/env.example ./env.example

# Copy built application (production) or source (development)
COPY --from=builder --chown=appuser:nodejs /app/dist ./dist
COPY --from=builder --chown=appuser:nodejs /app/apps/auth/src ./src
COPY --from=builder --chown=appuser:nodejs /app/libs ./libs
COPY --from=builder --chown=appuser:nodejs /app/nx.json ./nx.json
COPY --from=builder --chown=appuser:nodejs /app/tsconfig.base.json ./tsconfig.base.json

# Create directories for certificates and data persistence
RUN mkdir -p /app/certs /app/data /app/logs && \
    chown -R appuser:nodejs /app/certs /app/data /app/logs

# Switch to non-root user
USER appuser

# Set environment variables
ENV NODE_ENV=${NODE_ENV}
ENV PORT=3333
ENV LOG_LEVEL=${LOG_LEVEL:-info}

# Expose port
EXPOSE 3333

# Add health check (supports both HTTP and HTTPS with mTLS)
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD curl -f http://localhost:3333/health || curl -k --cert /app/certs/client-cert.pem --key /app/certs/client-key.pem --cacert /app/certs/ca-cert.pem https://localhost:3333/health || exit 1

# Add labels for metadata
LABEL maintainer="ts-template-2025"
LABEL version="1.0.0"
LABEL description="Authentication and authorization service"
LABEL org.opencontainers.image.source="https://github.com/ts-template-2025/ts-template-2025"

# Start the application based on build target
CMD if [ "$BUILD_TARGET" = "prod" ]; then \
        exec bun run dist/apps/auth/main.js; \
    else \
        exec bun run --hot apps/auth/src/main.ts; \
    fi
