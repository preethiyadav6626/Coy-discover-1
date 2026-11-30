import { Router } from 'express';
import type { MatchController } from '../controllers/match.controller';
import { validateRequest } from '../middleware/validateRequest';
import {
  profileIdParamSchema as matchIdParamSchema,
  sendMessageSchema,
} from '../schemas/profile.schema';
import { asyncHandler } from '../utils/asyncHandler';

export function createMatchRouter(controller: MatchController): Router {
  const router = Router();
  router.get('/', asyncHandler(controller.getMatches));
  router.delete(
    '/:id',
    validateRequest({ params: matchIdParamSchema }),
    asyncHandler(controller.unmatch),
  );
  router.get(
    '/:id/messages',
    validateRequest({ params: matchIdParamSchema }),
    asyncHandler(controller.getMessages),
  );
  router.post(
    '/:id/messages',
    validateRequest({ params: matchIdParamSchema, body: sendMessageSchema }),
    asyncHandler(controller.sendMessage),
  );
  router.post(
    '/:id/read',
    validateRequest({ params: matchIdParamSchema }),
    asyncHandler(controller.markRead),
  );
  return router;
}
