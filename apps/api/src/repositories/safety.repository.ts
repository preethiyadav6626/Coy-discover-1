import type { Prisma, PrismaClient, ReportReason } from '@prisma/client';

type DbClient = PrismaClient | Prisma.TransactionClient;

export class SafetyRepository {
  constructor(private readonly db: PrismaClient) {}

  async upsertBlock(
    blockerId: string,
    targetProfileId: string,
    client: DbClient = this.db,
  ): Promise<void> {
    await client.block.upsert({
      where: { blockerId_targetProfileId: { blockerId, targetProfileId } },
      update: {},
      create: { blockerId, targetProfileId },
    });
  }

  async createReport(
    reporterId: string,
    targetProfileId: string,
    reason: ReportReason,
    details: string | undefined,
    client: DbClient = this.db,
  ): Promise<void> {
    await client.report.create({
      data: { reporterId, targetProfileId, reason, details },
    });
  }
}
