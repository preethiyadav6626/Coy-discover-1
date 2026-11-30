import { Router } from 'express';
import type { FeedController } from '../controllers/feed.controller';
import { validateRequest } from '../middleware/validateRequest';
import { feedQuerySchema } from '../schemas/profile.schema';
import { asyncHandler } from '../utils/asyncHandler';

export function createFeedRouter(controller: FeedController): Router {
  const router = Router();
  router.get('/', validateRequest({ query: feedQuerySchema }), asyncHandler(controller.getFeed));
  router.get('/filter-options', asyncHandler(controller.getFilterOptions));
  return router;
}
