# =====================================================
# GoldenCity Real Estate Platform - Production Dockerfile
# Multi-stage build for optimized production deployment
# =====================================================

# Stage 1: Build Frontend
FROM node:18-alpine AS frontend-builder

# Set working directory
WORKDIR /app

# Copy package files for better caching
COPY package*.json ./
COPY postcss.config.js ./
COPY tailwind.config.js ./
COPY config-overrides.js ./

# Install dependencies (including dev dependencies for build)
RUN npm ci --silent

# Copy source code
COPY src/ ./src/
COPY public/ ./public/

# Build optimized production bundle
RUN npm run build

# Stage 2: Backend Dependencies  
FROM node:18-alpine AS backend-deps

# Set working directory
WORKDIR /app

# Copy backend package files
COPY package*.json ./

# Install only production dependencies for backend
RUN npm ci --only=production --silent && npm cache clean --force

# Stage 3: Production Runtime
FROM node:18-alpine AS production

# Install security updates and useful tools
RUN apk update && apk add --no-cache \
    dumb-init \
    curl \
    && rm -rf /var/cache/apk/*

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S goldencity -u 1001

# Set working directory
WORKDIR /app

# Copy backend dependencies
COPY --from=backend-deps --chown=goldencity:nodejs /app/node_modules ./node_modules

# Copy backend source code
COPY --chown=goldencity:nodejs server/ ./server/
COPY --chown=goldencity:nodejs package*.json ./

# Copy built frontend from stage 1
COPY --from=frontend-builder --chown=goldencity:nodejs /app/build ./build

# Copy configuration files
COPY --chown=goldencity:nodejs .env* ./

# Create necessary directories with proper permissions
RUN mkdir -p /app/logs && chown goldencity:nodejs /app/logs

# Switch to non-root user
USER goldencity

# Expose ports
EXPOSE 3099

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:3099/api/notes || exit 1

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]

# Start the application
CMD ["node", "server/server.js"]