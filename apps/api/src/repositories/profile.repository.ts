import type { Prisma, PrismaClient } from '@prisma/client';
import type {
  FeedFilterOptions,
  FeedFilters,
  PublicProfile,
  UpdateProfileInput,
} from '@coy/shared';

type DbClient = PrismaClient | Prisma.TransactionClient;

export const PUBLIC_PROFILE_SELECT = {
  id: true,
  name: true,
  age: true,
  photo: true,
  bio: true,
  city: true,
  college: true,
  interests: true,
  createdAt: true,
} as const;

export interface PublicProfileRow {
  id: string;
  name: string;
  age: number;
  photo: string;
  bio: string;
  city: string | null;
  college: string | null;
  interests: string[];
  createdAt: Date;
}

export interface InternalProfileRow extends PublicProfileRow {
  userId: string | null;
}

export function toPublicProfile(row: PublicProfileRow): PublicProfile {
  return {
    id: row.id,
    name: row.name,
    age: row.age,
    photo: row.photo,
    bio: row.bio,
    city: row.city,
    college: row.college,
    interests: row.interests,
    createdAt: row.createdAt.toISOString(),
  };
}

export class ProfileRepository {
  constructor(private readonly db: PrismaClient) {}

  private buildFeedWhere(swiperId: string, filters: FeedFilters = {}): Prisma.ProfileWhereInput {
    const and: Prisma.ProfileWhereInput[] = [
      { OR: [{ userId: null }, { userId: { not: swiperId } }] },
      { swipesReceived: { none: { swiperId } } },
      { blocksReceived: { none: { blockerId: swiperId } } },
    ];
    if (filters.minAge !== undefined) and.push({ age: { gte: filters.minAge } });
    if (filters.maxAge !== undefined) and.push({ age: { lte: filters.maxAge } });
    if (filters.city) and.push({ city: { equals: filters.city, mode: 'insensitive' } });
    if (filters.interests && filters.interests.length > 0) {
      and.push({ interests: { hasSome: filters.interests } });
    }
    return { AND: and };
  }

  async findUnswipedProfiles(
    swiperId: string,
    page: number,
    limit: number,
    filters: FeedFilters = {},
  ): Promise<{ profiles: PublicProfile[]; totalRemaining: number }> {
    const where = this.buildFeedWhere(swiperId, filters);

    const [totalRemaining, rows] = await Promise.all([
      this.db.profile.count({ where }),
      this.db.profile.findMany({
        where,
        select: PUBLIC_PROFILE_SELECT,
        orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return {
      profiles: rows.map(toPublicProfile),
      totalRemaining,
    };
  }

  /** Values the filter sheet can offer, taken from the profiles you can still see. */
  async getFeedFilterOptions(swiperId: string): Promise<FeedFilterOptions> {
    const rows = await this.db.profile.findMany({
      where: this.buildFeedWhere(swiperId),
      select: { age: true, city: true, interests: true },
    });
    const cities = new Set<string>();
    const interests = new Set<string>();
    let minAge: number | null = null;
    let maxAge: number | null = null;
    for (const row of rows) {
      if (row.city) cities.add(row.city);
      row.interests.forEach((interest) => interests.add(interest));
      minAge = minAge === null ? row.age : Math.min(minAge, row.age);
      maxAge = maxAge === null ? row.age : Math.max(maxAge, row.age);
    }
    return {
      cities: [...cities].sort((a, b) => a.localeCompare(b)),
      interests: [...interests].sort((a, b) => a.localeCompare(b)),
      minAge,
      maxAge,
    };
  }

  async findOwnProfile(userId: string): Promise<PublicProfile | null> {
    const row = await this.db.profile.findUnique({
      where: { userId },
      select: PUBLIC_PROFILE_SELECT,
    });
    return row ? toPublicProfile(row) : null;
  }

  async updateOwnProfile(userId: string, data: UpdateProfileInput): Promise<PublicProfile> {
    const row = await this.db.profile.update({
      where: { userId },
      data,
      select: PUBLIC_PROFILE_SELECT,
    });
    return toPublicProfile(row);
  }

  async findPublicById(profileId: string): Promise<PublicProfile | null> {
    const row = await this.db.profile.findUnique({
      where: { id: profileId },
      select: PUBLIC_PROFILE_SELECT,
    });
    return row ? toPublicProfile(row) : null;
  }

  async findInternalById(
    profileId: string,
    client: DbClient = this.db,
  ): Promise<InternalProfileRow | null> {
    return client.profile.findUnique({
      where: { id: profileId },
      select: {
        ...PUBLIC_PROFILE_SELECT,
        userId: true,
      },
    });
  }

  async findByUserId(
    userId: string,
    client: DbClient = this.db,
  ): Promise<{ id: string; userId: string | null } | null> {
    return client.profile.findUnique({
      where: { userId },
      select: {
        id: true,
        userId: true,
      },
    });
  }
}
