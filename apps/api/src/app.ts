import type { PrismaClient } from '@prisma/client';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { API_PREFIX } from '@coy/shared';
import { prisma as defaultPrisma } from './config/database';
import { env } from './config/env';
import { swaggerSpec } from './config/swagger';
import { createIdentityMiddleware, type UserIdentityResolver } from './middleware/demoAuth';
import { errorHandler } from './middleware/errorHandler';
import { notFoundHandler } from './middleware/notFound';
import { createApiRateLimiter } from './middleware/rateLimiter';
import { createApiRouter } from './routes';
import { logger } from './utils/logger';

export interface CreateAppOptions {
  db?: PrismaClient;
  resolveUserId?: UserIdentityResolver;
  enableRequestLogging?: boolean;
  /** Overrides DEMO_AUTO_REPLY (used by tests). */
  autoReply?: boolean;
}

export function createApp(options: CreateAppOptions = {}): Express {
  const db = options.db ?? defaultPrisma;
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: env.NODE_ENV === 'production' ? undefined : false,
    }),
  );

  const allowedOrigins = env.CORS_ORIGIN.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
          callback(null, true);
          return;
        }
        callback(new Error(`Origin ${origin} not allowed by CORS`));
      },
      credentials: true,
    }),
  );

  app.use(express.json({ limit: '100kb' }));
  app.use(createApiRateLimiter());

  if (options.enableRequestLogging ?? env.NODE_ENV !== 'test') {
    app.use((req, res, next) => {
      const startedAt = Date.now();
      res.on('finish', () => {
        logger.info('http_request', {
          method: req.method,
          path: req.originalUrl,
          statusCode: res.statusCode,
          durationMs: Date.now() - startedAt,
        });
      });
      next();
    });
  }

  app.use(createIdentityMiddleware(options.resolveUserId));

  app.get(`${API_PREFIX}/docs.json`, (_req, res) => {
    res.status(200).json(swaggerSpec);
  });
  app.use(`${API_PREFIX}/docs`, swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  app.use(API_PREFIX, createApiRouter(db, { autoReply: options.autoReply }));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
