import { API_PREFIX } from '@coy/shared';
import { createApp } from './app';
import { prisma } from './config/database';
import { env } from './config/env';
import { logger } from './utils/logger';

const app = createApp();

const server = app.listen(env.PORT, () => {
  logger.info('Coy Discover API server started', {
    port: env.PORT,
    nodeEnv: env.NODE_ENV,
    docsPath: `${API_PREFIX}/docs`,
  });
});

let isShuttingDown = false;

async function shutdown(signal: string): Promise<void> {
  if (isShuttingDown) return;
  isShuttingDown = true;

  logger.info('Graceful shutdown initiated', { signal });

  server.close(async (closeError) => {
    if (closeError) {
      logger.error('Error closing HTTP server', { error: closeError.message });
    }
    try {
      await prisma.$disconnect();
      logger.info('Database connection closed');
      process.exit(closeError ? 1 : 0);
    } catch (disconnectError) {
      logger.error('Error disconnecting database', {
        error: disconnectError instanceof Error ? disconnectError.message : 'Unknown error',
      });
      process.exit(1);
    }
  });

  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10_000).unref();
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
