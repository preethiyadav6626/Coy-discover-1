import { PrismaClient } from '@prisma/client';
import { env } from './env';

declare global {
  var __coyPrisma: PrismaClient | undefined;
}

export function createPrismaClient(): PrismaClient {
  return new PrismaClient({
    log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });
}

export const prisma: PrismaClient = globalThis.__coyPrisma ?? createPrismaClient();

if (env.NODE_ENV !== 'production') {
  globalThis.__coyPrisma = prisma;
}

export async function checkDatabaseConnection(client: PrismaClient = prisma): Promise<boolean> {
  try {
    await client.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}
