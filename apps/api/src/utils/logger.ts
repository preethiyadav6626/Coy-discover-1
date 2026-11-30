const REDACTED_KEYS = new Set(['password', 'token', 'secret', 'authorization', 'database_url']);

function sanitizeMeta(meta?: Record<string, unknown>): Record<string, unknown> | undefined {
  if (!meta) return undefined;
  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(meta)) {
    if (REDACTED_KEYS.has(key.toLowerCase())) {
      sanitized[key] = '[REDACTED]';
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

function formatEntry(
  level: 'info' | 'warn' | 'error',
  message: string,
  meta?: Record<string, unknown>,
): string {
  return JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    message,
    ...(meta ? { meta: sanitizeMeta(meta) } : {}),
  });
}

export const logger = {
  info(message: string, meta?: Record<string, unknown>): void {
    console.log(formatEntry('info', message, meta));
  },
  warn(message: string, meta?: Record<string, unknown>): void {
    console.warn(formatEntry('warn', message, meta));
  },
  error(message: string, meta?: Record<string, unknown>): void {
    console.error(formatEntry('error', message, meta));
  },
};
