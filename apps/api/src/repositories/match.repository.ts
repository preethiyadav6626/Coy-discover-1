import type { Match, Prisma, PrismaClient } from '@prisma/client';
import type { MatchDTO } from '@coy/shared';
import { PUBLIC_PROFILE_SELECT, toPublicProfile } from './profile.repository';

type DbClient = PrismaClient | Prisma.TransactionClient;

export function canonicalizeUserIds(userA: string, userB: string): [string, string] {
  return userA < userB ? [userA, userB] : [userB, userA];
}

function matchInclude(userId: string) {
  return {
    userOne: { include: { profile: { select: PUBLIC_PROFILE_SELECT } } },
    userTwo: { include: { profile: { select: PUBLIC_PROFILE_SELECT } } },
    messages: { orderBy: { createdAt: 'desc' as const }, take: 1 },
    _count: {
      select: { messages: { where: { senderId: { not: userId }, readAt: null } } },
    },
  } satisfies Prisma.MatchInclude;
}

type MatchRow = Prisma.MatchGetPayload<{ include: ReturnType<typeof matchInclude> }>;

export interface MatchWithOtherUser {
  dto: MatchDTO;
  otherUserId: string;
}

function toMatchWithOtherUser(row: MatchRow, userId: string): MatchWithOtherUser | null {
  const isUserOne = row.userOneId === userId;
  const otherProfile = isUserOne ? row.userTwo.profile : row.userOne.profile;
  if (!otherProfile) {
    return null;
  }
  const last = row.messages[0];
  return {
    otherUserId: isUserOne ? row.userTwoId : row.userOneId,
    dto: {
      id: row.id,
      matchedAt: row.createdAt.toISOString(),
      profile: toPublicProfile(otherProfile),
      unreadCount: row._count.messages,
      lastMessage: last
        ? {
            body: last.body,
            createdAt: last.createdAt.toISOString(),
            fromMe: last.senderId === userId,
          }
        : null,
    },
  };
}

export class MatchRepository {
  constructor(private readonly db: PrismaClient) {}

  async upsertCanonicalMatch(
    userA: string,
    userB: string,
    client: DbClient = this.db,
  ): Promise<Match> {
    const [userOneId, userTwoId] = canonicalizeUserIds(userA, userB);

    return client.match.upsert({
      where: {
        userOneId_userTwoId: {
          userOneId,
          userTwoId,
        },
      },
      update: {},
      create: {
        userOneId,
        userTwoId,
      },
    });
  }

  async findMatchesForUser(userId: string): Promise<MatchDTO[]> {
    const rows = await this.db.match.findMany({
      where: {
        OR: [{ userOneId: userId }, { userTwoId: userId }],
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: matchInclude(userId),
    });

    const matches: MatchDTO[] = [];
    for (const row of rows) {
      const mapped = toMatchWithOtherUser(row, userId);
      if (mapped) matches.push(mapped.dto);
    }

    // Conversations with the newest activity first
    return matches.sort((a, b) => {
      const aTime = a.lastMessage?.createdAt ?? a.matchedAt;
      const bTime = b.lastMessage?.createdAt ?? b.matchedAt;
      return bTime.localeCompare(aTime);
    });
  }

  /** A match you are part of, or null (also null if someone else's match). */
  async findMatchForUser(
    matchId: string,
    userId: string,
    client: DbClient = this.db,
  ): Promise<MatchWithOtherUser | null> {
    const row = await client.match.findFirst({
      where: {
        id: matchId,
        OR: [{ userOneId: userId }, { userTwoId: userId }],
      },
      include: matchInclude(userId),
    });
    return row ? toMatchWithOtherUser(row, userId) : null;
  }

  async deleteMatch(matchId: string, client: DbClient = this.db): Promise<void> {
    await client.match.deleteMany({ where: { id: matchId } });
  }

  async deleteMatchBetween(
    userA: string,
    userB: string,
    client: DbClient = this.db,
  ): Promise<number> {
    const [userOneId, userTwoId] = canonicalizeUserIds(userA, userB);
    const result = await client.match.deleteMany({ where: { userOneId, userTwoId } });
    return result.count;
  }
}
