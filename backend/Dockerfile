# ── Stage 1: Build ────────────────────────────────────────────────────
FROM node:18-alpine AS base

WORKDIR /app

# Copy package files first (layer caching — only reinstalls if deps change)
COPY package*.json ./

# Install only production dependencies
RUN npm ci --only=production

# ── Stage 2: Runtime ──────────────────────────────────────────────────
FROM node:18-alpine

WORKDIR /app

# Copy installed node_modules from build stage
COPY --from=base /app/node_modules ./node_modules

# Copy source code
COPY src/ ./src/
COPY package.json ./

# Cloud Run requires the container to listen on PORT env var (defaults to 8080)
ENV PORT=8080
ENV NODE_ENV=production

EXPOSE 8080

# Start the server
CMD ["node", "src/server.js"]
