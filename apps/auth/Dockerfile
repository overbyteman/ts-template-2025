# Multi-stage Dockerfile for Auth Service
# Stage 1: Builder
FROM oven/bun:1-alpine AS builder

# Set working directory
WORKDIR /app

# Install system dependencies for building
RUN apk add --no-cache \
    curl \
    ca-certificates \
    && rm -rf /var/cache/apk/*

# Copy all files
COPY . .

# Install dependencies
RUN bun install

# Build the application using Nx
RUN bunx nx build auth --prod

# Stage 2: Runtime
FROM oven/bun:1-alpine AS runtime

# Set working directory
WORKDIR /app

# Install runtime dependencies
RUN apk add --no-cache \
    curl \
    ca-certificates \
    tzdata \
    && rm -rf /var/cache/apk/*

# Create non-root user for security (bun user already exists in base image)
RUN addgroup -g 1001 -S nodejs || true && \
    adduser -S appuser -u 1001 -G nodejs || true

# Copy built application from builder stage
COPY --from=builder --chown=appuser:nodejs /app/dist ./dist
COPY --from=builder --chown=appuser:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=appuser:nodejs /app/package.json ./

# Copy environment template
COPY --from=builder --chown=appuser:nodejs /app/apps/auth/env.example ./env.example

# Create directories for data persistence
RUN mkdir -p /app/data /app/logs && \
    chown -R appuser:nodejs /app/data /app/logs

# Switch to non-root user
USER appuser

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3001
ENV LOG_LEVEL=info

# Expose port
EXPOSE 3001

# Add health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD curl -f http://localhost:3001/health || exit 1

# Add labels for metadata
LABEL maintainer="ts-template-2025"
LABEL version="1.0.0"
LABEL description="Authentication and authorization service"
LABEL org.opencontainers.image.source="https://github.com/ts-template-2025/ts-template-2025"

# Start the application
CMD ["bun", "run", "dist/apps/auth/main.js"]
