import { Prisma, type PrismaClient } from '@prisma/client';
import { ERROR_CODES, type SwipeAction, type SwipeResponseData } from '@coy/shared';
import { type ProfileRepository, toPublicProfile } from '../repositories/profile.repository';
import type { SwipeRepository } from '../repositories/swipe.repository';
import { canonicalizeUserIds, type MatchRepository } from '../repositories/match.repository';
import { AppError } from '../utils/AppError';

/** Runs inside the swipe transaction right after a new match is stored. */
export type MatchCreatedHook = (
  matchId: string,
  otherUserId: string,
  tx: Prisma.TransactionClient,
) => Promise<void>;

export class SwipeService {
  constructor(
    private readonly db: PrismaClient,
    private readonly profileRepository: ProfileRepository,
    private readonly swipeRepository: SwipeRepository,
    private readonly matchRepository: MatchRepository,
    private readonly onMatchCreated?: MatchCreatedHook,
  ) {}

  async recordSwipe(
    swiperId: string,
    targetProfileId: string,
    action: SwipeAction,
  ): Promise<SwipeResponseData> {
    const targetProfile = await this.profileRepository.findInternalById(targetProfileId);
    if (!targetProfile) {
      throw AppError.notFound(`Profile '${targetProfileId}' not found`);
    }

    if (targetProfile.userId && targetProfile.userId === swiperId) {
      throw AppError.forbidden(
        'You cannot swipe on your own profile',
        ERROR_CODES.SELF_SWIPE_FORBIDDEN,
      );
    }

    try {
      return await this.db.$transaction(async (tx) => {
        // Lock user rows in canonical ID order when both participants have user accounts
        // so concurrent reciprocal LIKEs serialize cleanly without deadlocks.
        if (targetProfile.userId) {
          const [firstUserId, secondUserId] = canonicalizeUserIds(swiperId, targetProfile.userId);
          await tx.$queryRaw`
            SELECT "id" FROM "User"
            WHERE "id" IN (${firstUserId}, ${secondUserId})
            ORDER BY "id" ASC
            FOR UPDATE
          `;
        }

        await this.swipeRepository.createSwipe(swiperId, targetProfileId, action, tx);

        if (action === 'PASS' || !targetProfile.userId) {
          return {
            success: true,
            action,
            matched: false,
          };
        }

        const swiperProfile = await this.profileRepository.findByUserId(swiperId, tx);
        if (!swiperProfile) {
          return {
            success: true,
            action,
            matched: false,
          };
        }

        const hasReciprocalLike = await this.swipeRepository.hasUserLikedProfile(
          targetProfile.userId,
          swiperProfile.id,
          tx,
        );

        if (!hasReciprocalLike) {
          return {
            success: true,
            action,
            matched: false,
          };
        }

        const match = await this.matchRepository.upsertCanonicalMatch(
          swiperId,
          targetProfile.userId,
          tx,
        );

        if (this.onMatchCreated) {
          await this.onMatchCreated(match.id, targetProfile.userId, tx);
        }

        return {
          success: true,
          action,
          matched: true,
          match: {
            id: match.id,
            matchedAt: match.createdAt.toISOString(),
            profile: toPublicProfile(targetProfile),
          },
        };
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw AppError.conflict(
          'You have already swiped on this profile',
          ERROR_CODES.DUPLICATE_SWIPE,
        );
      }
      throw error;
    }
  }
}
