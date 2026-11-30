import { Router } from 'express';
import type { ProfileController } from '../controllers/profile.controller';
import type { SafetyController } from '../controllers/safety.controller';
import { validateRequest } from '../middleware/validateRequest';
import { profileIdParamSchema, reportRequestSchema } from '../schemas/profile.schema';
import { asyncHandler } from '../utils/asyncHandler';

export function createProfileRouter(
  controller: ProfileController,
  safetyController: SafetyController,
): Router {
  const router = Router();
  router.get(
    '/:id',
    validateRequest({ params: profileIdParamSchema }),
    asyncHandler(controller.getProfileById),
  );
  router.post(
    '/:id/block',
    validateRequest({ params: profileIdParamSchema }),
    asyncHandler(safetyController.block),
  );
  router.post(
    '/:id/report',
    validateRequest({ params: profileIdParamSchema, body: reportRequestSchema }),
    asyncHandler(safetyController.report),
  );
  return router;
}
