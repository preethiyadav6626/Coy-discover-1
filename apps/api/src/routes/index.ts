import type { PrismaClient } from '@prisma/client';
import { Router } from 'express';
import type { ApiSuccessResponse, HealthResponseData } from '@coy/shared';
import { checkDatabaseConnection } from '../config/database';
import { env } from '../config/env';
import { FeedController } from '../controllers/feed.controller';
import { MatchController } from '../controllers/match.controller';
import { MeController } from '../controllers/me.controller';
import { ProfileController } from '../controllers/profile.controller';
import { SafetyController } from '../controllers/safety.controller';
import { SwipeController } from '../controllers/swipe.controller';
import { MatchRepository } from '../repositories/match.repository';
import { MessageRepository } from '../repositories/message.repository';
import { ProfileRepository } from '../repositories/profile.repository';
import { SafetyRepository } from '../repositories/safety.repository';
import { SwipeRepository } from '../repositories/swipe.repository';
import { FeedService } from '../services/feed.service';
import { DEMO_GREETING } from '../services/demoReplies';
import { MatchService } from '../services/match.service';
import { MeService } from '../services/me.service';
import { MessageService } from '../services/message.service';
import { ProfileService } from '../services/profile.service';
import { SafetyService } from '../services/safety.service';
import { SwipeService } from '../services/swipe.service';
import { asyncHandler } from '../utils/asyncHandler';
import { createFeedRouter } from './feed.routes';
import { createMatchRouter } from './match.routes';
import { createMeRouter } from './me.routes';
import { createProfileRouter } from './profile.routes';
import { createSwipeRouter } from './swipe.routes';

export interface ApiRouterOptions {
  /** Demo-only chat partner replies. Defaults to DEMO_AUTO_REPLY from .env. */
  autoReply?: boolean;
}

export function createApiRouter(db: PrismaClient, options: ApiRouterOptions = {}): Router {
  const router = Router();
  const autoReply = options.autoReply ?? env.DEMO_AUTO_REPLY;

  const profileRepository = new ProfileRepository(db);
  const swipeRepository = new SwipeRepository(db);
  const matchRepository = new MatchRepository(db);
  const messageRepository = new MessageRepository(db);
  const safetyRepository = new SafetyRepository(db);

  const feedService = new FeedService(profileRepository);
  const swipeService = new SwipeService(
    db,
    profileRepository,
    swipeRepository,
    matchRepository,
    autoReply
      ? async (matchId, otherUserId, tx) => {
          await messageRepository.create(matchId, otherUserId, DEMO_GREETING, tx);
        }
      : undefined,
  );
  const matchService = new MatchService(matchRepository);
  const messageService = new MessageService(matchRepository, messageRepository, autoReply);
  const safetyService = new SafetyService(db, profileRepository, matchRepository, safetyRepository);
  const meService = new MeService(profileRepository);
  const profileService = new ProfileService(profileRepository);

  const feedController = new FeedController(feedService);
  const swipeController = new SwipeController(swipeService);
  const matchController = new MatchController(matchService, messageService);
  const profileController = new ProfileController(profileService);
  const safetyController = new SafetyController(safetyService);
  const meController = new MeController(meService);

  router.get(
    '/health',
    asyncHandler(async (_req, res) => {
      const dbConnected = await checkDatabaseConnection(db);
      const payload: ApiSuccessResponse<HealthResponseData> = {
        success: true,
        data: {
          status: dbConnected ? 'ok' : 'degraded',
          database: dbConnected ? 'connected' : 'disconnected',
          timestamp: new Date().toISOString(),
          uptimeSeconds: Math.floor(process.uptime()),
        },
      };
      res.status(dbConnected ? 200 : 503).json(payload);
    }),
  );

  router.use('/feed', createFeedRouter(feedController));
  router.use('/swipe', createSwipeRouter(swipeController));
  router.use('/matches', createMatchRouter(matchController));
  router.use('/profiles', createProfileRouter(profileController, safetyController));
  router.use('/me', createMeRouter(meController));

  return router;
}
