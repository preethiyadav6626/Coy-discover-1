import { Router } from 'express';
import type { SwipeController } from '../controllers/swipe.controller';
import { validateRequest } from '../middleware/validateRequest';
import { createSwipeSchema } from '../schemas/swipe.schema';
import { asyncHandler } from '../utils/asyncHandler';

export function createSwipeRouter(controller: SwipeController): Router {
  const router = Router();
  router.post(
    '/',
    validateRequest({ body: createSwipeSchema }),
    asyncHandler(controller.createSwipe),
  );
  return router;
}
