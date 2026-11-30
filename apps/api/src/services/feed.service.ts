import type { FeedFilterOptions, FeedFilters, FeedResponseData } from '@coy/shared';
import type { ProfileRepository } from '../repositories/profile.repository';

export class FeedService {
  constructor(private readonly profileRepository: ProfileRepository) {}

  async getFeed(
    userId: string,
    page: number,
    limit: number,
    filters: FeedFilters = {},
  ): Promise<FeedResponseData> {
    const { profiles, totalRemaining } = await this.profileRepository.findUnswipedProfiles(
      userId,
      page,
      limit,
      filters,
    );

    const hasMore = page * limit < totalRemaining;

    return {
      profiles,
      pagination: {
        page,
        limit,
        totalRemaining,
        hasMore,
      },
      totalRemaining,
    };
  }

  async getFilterOptions(userId: string): Promise<FeedFilterOptions> {
    return this.profileRepository.getFeedFilterOptions(userId);
  }
}
