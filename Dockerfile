# Stage 1: Builder (install + build)
FROM node:20-alpine AS builder

WORKDIR /app

# Install pnpm globally
RUN npm install -g pnpm@10

# Copy only dependency files first (better caching)
COPY package.json pnpm-lock.yaml ./
COPY prisma ./prisma

# Install ALL dependencies (including dev for build)
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .


RUN pnpm build

# Stage 2: Production (lean image)
FROM node:20-alpine AS production

WORKDIR /app

RUN npm install -g pnpm@10

# Run as non-root user (security bonus)
RUN addgroup -g 1001 nodejs && \
    adduser -S appuser -u 1001 -G nodejs && \
    chown -R appuser:nodejs /app

# Copy only needed files from builder
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma.config.ts ./prisma.config.ts   

USER appuser

EXPOSE 3000

# Start the app (use your actual entry point)
CMD ["node", "dist/src/server.js"]