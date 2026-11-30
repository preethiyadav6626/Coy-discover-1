import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';

export type UserIdentityResolver = (req: Request) => string;

declare module 'express-serve-static-core' {
  interface Request {
    currentUserId: string;
  }
}

/**
 * Centralized identity middleware for the single demo-user assignment mode.
 * Designed so a real JWT/session middleware can replace this in one place later.
 */
export function createIdentityMiddleware(resolveUserId?: UserIdentityResolver) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    req.currentUserId = resolveUserId ? resolveUserId(req) : env.DEMO_USER_ID;
    next();
  };
}
