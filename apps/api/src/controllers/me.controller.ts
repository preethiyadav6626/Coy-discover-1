import type { Request, Response } from 'express';
import type { ApiSuccessResponse, PublicProfile } from '@coy/shared';
import type { MeService } from '../services/me.service';
import { updateProfileSchema } from '../schemas/profile.schema';

export class MeController {
  constructor(private readonly meService: MeService) {}

  getMe = async (req: Request, res: Response<ApiSuccessResponse<PublicProfile>>): Promise<void> => {
    const data = await this.meService.getMyProfile(req.currentUserId);
    res.status(200).json({ success: true, data });
  };

  updateMe = async (
    req: Request,
    res: Response<ApiSuccessResponse<PublicProfile>>,
  ): Promise<void> => {
    const body = updateProfileSchema.parse(req.body);
    const data = await this.meService.updateMyProfile(req.currentUserId, body);
    res.status(200).json({ success: true, data });
  };
}
