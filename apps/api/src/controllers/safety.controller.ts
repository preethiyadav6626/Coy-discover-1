import type { Request, Response } from 'express';
import type { ApiSuccessResponse } from '@coy/shared';
import type { SafetyService } from '../services/safety.service';
import { profileIdParamSchema, reportRequestSchema } from '../schemas/profile.schema';

export class SafetyController {
  constructor(private readonly safetyService: SafetyService) {}

  block = async (
    req: Request,
    res: Response<ApiSuccessResponse<{ blocked: true }>>,
  ): Promise<void> => {
    const { id } = profileIdParamSchema.parse(req.params);
    const data = await this.safetyService.blockProfile(req.currentUserId, id);
    res.status(200).json({ success: true, data });
  };

  report = async (
    req: Request,
    res: Response<ApiSuccessResponse<{ reported: true; blocked: true }>>,
  ): Promise<void> => {
    const { id } = profileIdParamSchema.parse(req.params);
    const { reason, details } = reportRequestSchema.parse(req.body);
    const data = await this.safetyService.reportProfile(req.currentUserId, id, reason, details);
    res.status(201).json({ success: true, data });
  };
}
