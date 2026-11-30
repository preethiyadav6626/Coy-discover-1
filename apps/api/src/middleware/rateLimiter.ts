import rateLimit from 'express-rate-limit';
import { ERROR_CODES, type ApiErrorResponse } from '@coy/shared';
import { env } from '../config/env';

export function createApiRateLimiter() {
  return rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX_REQUESTS,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => env.NODE_ENV === 'test',
    handler: (_req, res) => {
      const payload: ApiErrorResponse = {
        success: false,
        error: {
          code: ERROR_CODES.RATE_LIMIT_EXCEEDED,
          message: 'Too many requests. Please try again shortly.',
        },
      };
      res.status(429).json(payload);
    },
  });
}
