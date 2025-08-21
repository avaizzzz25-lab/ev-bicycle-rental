# Multi-stage build for EV Bicycle Rental App
FROM node:18-alpine AS base

# Install dependencies for both client and server
FROM base AS deps
WORKDIR /app

# Copy root package.json for workspace setup
COPY package*.json ./
RUN npm ci --only=production

# Copy server dependencies
COPY server/package*.json ./server/
WORKDIR /app/server
RUN npm ci --only=production

# Copy client dependencies
WORKDIR /app
COPY client/package*.json ./client/
WORKDIR /app/client
RUN npm ci --only=production

# Build client
FROM base AS client-builder
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# Production server image
FROM base AS production
WORKDIR /app

# Copy server dependencies
COPY --from=deps /app/server/node_modules ./server/node_modules
COPY server/ ./server/

# Copy built client files
COPY --from=client-builder /app/client/build ./client/build

# Create uploads directory
RUN mkdir -p server/uploads

# Set environment
ENV NODE_ENV=production

# Expose server port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node server/healthcheck.js || exit 1

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001

# Change ownership
RUN chown -R nodejs:nodejs /app
USER nodejs

# Start the server
CMD ["node", "server/index.js"]
