import type { Prisma, PrismaClient, Swipe, SwipeAction } from '@prisma/client';

type DbClient = PrismaClient | Prisma.TransactionClient;

export class SwipeRepository {
  constructor(private readonly db: PrismaClient) {}

  async createSwipe(
    swiperId: string,
    targetProfileId: string,
    action: SwipeAction,
    client: DbClient = this.db,
  ): Promise<Swipe> {
    return client.swipe.create({
      data: {
        swiperId,
        targetProfileId,
        action,
      },
    });
  }

  async hasUserLikedProfile(
    swiperId: string,
    targetProfileId: string,
    client: DbClient = this.db,
  ): Promise<boolean> {
    const existing = await client.swipe.findUnique({
      where: {
        swiperId_targetProfileId: {
          swiperId,
          targetProfileId,
        },
      },
      select: {
        action: true,
      },
    });

    return existing?.action === 'LIKE';
  }
}
