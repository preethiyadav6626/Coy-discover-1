import type { Message, Prisma, PrismaClient } from '@prisma/client';
import type { MessageDTO } from '@coy/shared';

type DbClient = PrismaClient | Prisma.TransactionClient;

export function toMessageDTO(row: Message, viewerId: string): MessageDTO {
  return {
    id: row.id,
    matchId: row.matchId,
    body: row.body,
    createdAt: row.createdAt.toISOString(),
    fromMe: row.senderId === viewerId,
    readAt: row.readAt ? row.readAt.toISOString() : null,
  };
}

export class MessageRepository {
  constructor(private readonly db: PrismaClient) {}

  async create(
    matchId: string,
    senderId: string,
    body: string,
    client: DbClient = this.db,
  ): Promise<Message> {
    return client.message.create({ data: { matchId, senderId, body } });
  }

  async listForMatch(matchId: string): Promise<Message[]> {
    return this.db.message.findMany({
      where: { matchId },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });
  }

  async countFromSender(matchId: string, senderId: string): Promise<number> {
    return this.db.message.count({ where: { matchId, senderId } });
  }

  /** Marks everything the other person sent in this match as read by `readerId`. */
  async markRead(matchId: string, readerId: string): Promise<number> {
    const result = await this.db.message.updateMany({
      where: { matchId, senderId: { not: readerId }, readAt: null },
      data: { readAt: new Date() },
    });
    return result.count;
  }
}
