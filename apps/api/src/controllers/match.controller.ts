import type { Request, Response } from 'express';
import type {
  ApiSuccessResponse,
  ConversationResponseData,
  MatchesResponseData,
  MessageDTO,
} from '@coy/shared';
import type { MatchService } from '../services/match.service';
import type { MessageService } from '../services/message.service';
import { profileIdParamSchema, sendMessageSchema } from '../schemas/profile.schema';

export class MatchController {
  constructor(
    private readonly matchService: MatchService,
    private readonly messageService: MessageService,
  ) {}

  getMatches = async (
    req: Request,
    res: Response<ApiSuccessResponse<MatchesResponseData>>,
  ): Promise<void> => {
    const data = await this.matchService.getMatchesForUser(req.currentUserId);
    res.status(200).json({ success: true, data });
  };

  unmatch = async (
    req: Request,
    res: Response<ApiSuccessResponse<{ unmatched: true }>>,
  ): Promise<void> => {
    const { id } = profileIdParamSchema.parse(req.params);
    const data = await this.matchService.unmatch(id, req.currentUserId);
    res.status(200).json({ success: true, data });
  };

  getMessages = async (
    req: Request,
    res: Response<ApiSuccessResponse<ConversationResponseData>>,
  ): Promise<void> => {
    const { id } = profileIdParamSchema.parse(req.params);
    const data = await this.messageService.getConversation(id, req.currentUserId);
    res.status(200).json({ success: true, data });
  };

  sendMessage = async (
    req: Request,
    res: Response<ApiSuccessResponse<MessageDTO>>,
  ): Promise<void> => {
    const { id } = profileIdParamSchema.parse(req.params);
    const { body } = sendMessageSchema.parse(req.body);
    const data = await this.messageService.sendMessage(id, req.currentUserId, body);
    res.status(201).json({ success: true, data });
  };

  markRead = async (
    req: Request,
    res: Response<ApiSuccessResponse<{ marked: number }>>,
  ): Promise<void> => {
    const { id } = profileIdParamSchema.parse(req.params);
    const data = await this.messageService.markRead(id, req.currentUserId);
    res.status(200).json({ success: true, data });
  };
}
