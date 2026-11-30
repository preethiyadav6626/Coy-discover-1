import type { PublicProfile } from '@coy/shared';
import type { ProfileRepository } from '../repositories/profile.repository';
import { AppError } from '../utils/AppError';

export class ProfileService {
  constructor(private readonly profileRepository: ProfileRepository) {}

  async getPublicProfileById(profileId: string): Promise<PublicProfile> {
    const profile = await this.profileRepository.findPublicById(profileId);
    if (!profile) {
      throw AppError.notFound(`Profile '${profileId}' not found`);
    }
    return profile;
  }
}
