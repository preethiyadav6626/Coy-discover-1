# ---- Build stage ----
FROM node:22-alpine AS builder
WORKDIR /app

# Prisma's query engine needs OpenSSL on Alpine
RUN apk add --no-cache openssl

COPY package.json package-lock.json ./
COPY packages/shared/package.json ./packages/shared/
COPY apps/api/package.json ./apps/api/
COPY apps/web/package.json ./apps/web/
COPY prisma ./prisma/

# --include-workspace-root: prisma + typescript are root devDependencies
RUN npm ci --workspace=@coy/shared --workspace=@coy/api --include-workspace-root

COPY tsconfig.base.json ./
COPY packages/shared ./packages/shared/
COPY apps/api ./apps/api/

# The API type-checks against the generated Prisma client, so generate before building
RUN npx prisma generate --schema=prisma/schema.prisma
RUN npm run build --workspace=@coy/shared && npm run build --workspace=@coy/api

# ---- Runtime stage ----
FROM node:22-alpine AS runtime
WORKDIR /app

ENV NODE_ENV=production
RUN apk add --no-cache openssl

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/api/dist ./apps/api/dist
# node_modules/@coy/shared is a workspace symlink to this folder
COPY --from=builder /app/packages/shared ./packages/shared
COPY --from=builder /app/prisma ./prisma

EXPOSE 4000

CMD ["node", "apps/api/dist/server.js"]
