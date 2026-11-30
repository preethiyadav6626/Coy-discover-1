import type { Request, Response } from 'express';
import type { ApiSuccessResponse, PublicProfile } from '@coy/shared';
import type { ProfileService } from '../services/profile.service';
import { profileIdParamSchema } from '../schemas/profile.schema';

export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  getProfileById = async (
    req: Request,
    res: Response<ApiSuccessResponse<PublicProfile>>,
  ): Promise<void> => {
    const { id } = profileIdParamSchema.parse(req.params);
    const data = await this.profileService.getPublicProfileById(id);
    res.status(200).json({
      success: true,
      data,
    });
  };
}
