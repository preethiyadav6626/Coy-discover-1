import type { ConversationResponseData, MessageDTO } from '@coy/shared';
import type { MatchRepository } from '../repositories/match.repository';
import { type MessageRepository, toMessageDTO } from '../repositories/message.repository';
import { AppError } from '../utils/AppError';
import { pickDemoReply } from './demoReplies';

export class MessageService {
  constructor(
    private readonly matchRepository: MatchRepository,
    private readonly messageRepository: MessageRepository,
    private readonly autoReply: boolean,
  ) {}

  private async requireMatch(matchId: string, userId: string) {
    const match = await this.matchRepository.findMatchForUser(matchId, userId);
    if (!match) {
      throw AppError.notFound(`Match '${matchId}' not found`);
    }
    return match;
  }

  async getConversation(matchId: string, userId: string): Promise<ConversationResponseData> {
    const match = await this.requireMatch(matchId, userId);
    const rows = await this.messageRepository.listForMatch(matchId);
    return {
      match: match.dto,
      messages: rows.map((row) => toMessageDTO(row, userId)),
    };
  }

  async markRead(matchId: string, userId: string): Promise<{ marked: number }> {
    await this.requireMatch(matchId, userId);
    const marked = await this.messageRepository.markRead(matchId, userId);
    return { marked };
  }

  async sendMessage(matchId: string, userId: string, body: string): Promise<MessageDTO> {
    const match = await this.requireMatch(matchId, userId);
    const created = await this.messageRepository.create(matchId, userId, body);

    if (this.autoReply) {
      const sent = await this.messageRepository.countFromSender(matchId, match.otherUserId);
      await this.messageRepository.create(matchId, match.otherUserId, pickDemoReply(sent));
    }

    return toMessageDTO(created, userId);
  }
}
