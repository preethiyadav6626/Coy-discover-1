import type { PublicProfile, UpdateProfileInput } from '@coy/shared';
import type { ProfileRepository } from '../repositories/profile.repository';
import { AppError } from '../utils/AppError';

export class MeService {
  constructor(private readonly profileRepository: ProfileRepository) {}

  async getMyProfile(userId: string): Promise<PublicProfile> {
    const profile = await this.profileRepository.findOwnProfile(userId);
    if (!profile) {
      throw AppError.notFound('Your profile was not found');
    }
    return profile;
  }

  async updateMyProfile(userId: string, data: UpdateProfileInput): Promise<PublicProfile> {
    await this.getMyProfile(userId);
    return this.profileRepository.updateOwnProfile(userId, data);
  }
}
