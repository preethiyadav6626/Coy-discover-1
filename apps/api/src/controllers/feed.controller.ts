import type { Request, Response } from 'express';
import type { ApiSuccessResponse, FeedFilterOptions, FeedResponseData } from '@coy/shared';
import type { FeedService } from '../services/feed.service';
import { feedQuerySchema } from '../schemas/profile.schema';

export class FeedController {
  constructor(private readonly feedService: FeedService) {}

  getFeed = async (
    req: Request,
    res: Response<ApiSuccessResponse<FeedResponseData>>,
  ): Promise<void> => {
    const { page, limit, minAge, maxAge, city, interests } = feedQuerySchema.parse(req.query);
    const data = await this.feedService.getFeed(req.currentUserId, page, limit, {
      minAge,
      maxAge,
      city,
      interests,
    });
    res.status(200).json({
      success: true,
      data,
    });
  };

  getFilterOptions = async (
    req: Request,
    res: Response<ApiSuccessResponse<FeedFilterOptions>>,
  ): Promise<void> => {
    const data = await this.feedService.getFilterOptions(req.currentUserId);
    res.status(200).json({
      success: true,
      data,
    });
  };
}
