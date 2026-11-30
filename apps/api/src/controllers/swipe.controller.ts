import type { Request, Response } from 'express';
import type { ApiSuccessResponse, SwipeResponseData } from '@coy/shared';
import type { SwipeService } from '../services/swipe.service';
import { createSwipeSchema } from '../schemas/swipe.schema';

export class SwipeController {
  constructor(private readonly swipeService: SwipeService) {}

  createSwipe = async (
    req: Request,
    res: Response<ApiSuccessResponse<SwipeResponseData>>,
  ): Promise<void> => {
    const { targetProfileId, action } = createSwipeSchema.parse(req.body);
    const data = await this.swipeService.recordSwipe(req.currentUserId, targetProfileId, action);
    res.status(200).json({
      success: true,
      data,
    });
  };
}
