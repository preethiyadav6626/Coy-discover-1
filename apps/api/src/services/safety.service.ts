import type { PrismaClient } from '@prisma/client';
import { ERROR_CODES, type ReportReason } from '@coy/shared';
import type { MatchRepository } from '../repositories/match.repository';
import type { ProfileRepository } from '../repositories/profile.repository';
import type { SafetyRepository } from '../repositories/safety.repository';
import { AppError } from '../utils/AppError';

export class SafetyService {
  constructor(
    private readonly db: PrismaClient,
    private readonly profileRepository: ProfileRepository,
    private readonly matchRepository: MatchRepository,
    private readonly safetyRepository: SafetyRepository,
  ) {}

  private async requireOtherProfile(userId: string, profileId: string) {
    const profile = await this.profileRepository.findInternalById(profileId);
    if (!profile) {
      throw AppError.notFound(`Profile '${profileId}' not found`);
    }
    if (profile.userId && profile.userId === userId) {
      throw AppError.forbidden(
        'You cannot do this to your own profile',
        ERROR_CODES.SELF_ACTION_FORBIDDEN,
      );
    }
    return profile;
  }

  /** Blocks a profile: it never shows up again and any match with it is removed. */
  async blockProfile(userId: string, profileId: string): Promise<{ blocked: true }> {
    const profile = await this.requireOtherProfile(userId, profileId);
    await this.db.$transaction(async (tx) => {
      await this.safetyRepository.upsertBlock(userId, profileId, tx);
      if (profile.userId) {
        await this.matchRepository.deleteMatchBetween(userId, profile.userId, tx);
      }
    });
    return { blocked: true };
  }

  /** A report always blocks the profile too. */
  async reportProfile(
    userId: string,
    profileId: string,
    reason: ReportReason,
    details?: string,
  ): Promise<{ reported: true; blocked: true }> {
    const profile = await this.requireOtherProfile(userId, profileId);
    await this.db.$transaction(async (tx) => {
      await this.safetyRepository.createReport(userId, profileId, reason, details, tx);
      await this.safetyRepository.upsertBlock(userId, profileId, tx);
      if (profile.userId) {
        await this.matchRepository.deleteMatchBetween(userId, profile.userId, tx);
      }
    });
    return { reported: true, blocked: true };
  }
}
