import { Router } from 'express';
import type { MeController } from '../controllers/me.controller';
import { validateRequest } from '../middleware/validateRequest';
import { updateProfileSchema } from '../schemas/profile.schema';
import { asyncHandler } from '../utils/asyncHandler';

export function createMeRouter(controller: MeController): Router {
  const router = Router();
  router.get('/', asyncHandler(controller.getMe));
  router.patch(
    '/',
    validateRequest({ body: updateProfileSchema }),
    asyncHandler(controller.updateMe),
  );
  return router;
}
