import { execSync } from 'node:child_process';
import path from 'node:path';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { DEMO_USER, seedDatabase } from '../../../prisma/seed';

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const databaseUrl = process.env.TEST_DATABASE_URL;
if (!databaseUrl) {
  throw new Error(
    'TEST_DATABASE_URL must be set in .env (a dedicated database, never the dev DB).',
  );
}
if (databaseUrl === process.env.DATABASE_URL) {
  throw new Error('TEST_DATABASE_URL must differ from DATABASE_URL: these tests wipe all data.');
}

const prisma = new PrismaClient({
  datasources: {
    db: { url: databaseUrl },
  },
});

let activeUserId = DEMO_USER.id;
const app = createApp({
  db: prisma,
  resolveUserId: () => activeUserId,
  enableRequestLogging: false,
});

async function resetAndSeed(): Promise<void> {
  await prisma.match.deleteMany();
  await prisma.swipe.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.user.deleteMany();
  await seedDatabase(prisma);
  activeUserId = DEMO_USER.id;
}

describe('Coy Discover API Integration Tests (PostgreSQL)', () => {
  beforeAll(async () => {
    const rootDir = path.resolve(__dirname, '../../..');
    execSync('npx prisma migrate deploy --schema=prisma/schema.prisma', {
      cwd: rootDir,
      env: { ...process.env, DATABASE_URL: databaseUrl },
      stdio: 'pipe',
    });
    await prisma.$connect();
  }, 30_000);

  beforeEach(async () => {
    await resetAndSeed();
  });

  afterAll(async () => {
    await resetAndSeed();
    await prisma.$disconnect();
  });

  it('seedDatabase is idempotent and seeds >= 30 profiles with zero pre-seeded matches', async () => {
    await seedDatabase(prisma);
    const totalProfiles = await prisma.profile.count();
    const matchCount = await prisma.match.count();
    expect(totalProfiles).toBeGreaterThanOrEqual(31);
    expect(matchCount).toBe(0);
  });

  it('GET /api/v1/health reports connected database without leaking credentials', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.database).toBe('connected');
    expect(JSON.stringify(res.body)).not.toContain('coy_password');
  });

  it('1 & 2. GET /feed returns only unswiped profiles and excludes own profile', async () => {
    const initialRes = await request(app).get('/api/v1/feed?limit=50');
    expect(initialRes.status).toBe(200);
    expect(initialRes.body.success).toBe(true);

    const { profiles, totalRemaining } = initialRes.body.data;
    expect(totalRemaining).toBe(32);
    expect(profiles).toHaveLength(32);
    expect(profiles.some((p: { id: string }) => p.id === DEMO_USER.profile.id)).toBe(false);

    // Swipe on first profile
    const firstId = profiles[0].id as string;
    await request(app).post('/api/v1/swipe').send({ targetProfileId: firstId, action: 'PASS' });

    const afterSwipeRes = await request(app).get('/api/v1/feed?limit=50');
    expect(afterSwipeRes.status).toBe(200);
    expect(afterSwipeRes.body.data.totalRemaining).toBe(31);
    expect(afterSwipeRes.body.data.profiles.some((p: { id: string }) => p.id === firstId)).toBe(
      false,
    );
  });

  it('3. Incoming likes are NEVER exposed in feed, profiles, or matches before mutual like', async () => {
    const feedRes = await request(app).get('/api/v1/feed?limit=50');
    const rawFeed = JSON.stringify(feedRes.body);

    // profile-002 (Priya) has an incoming LIKE seeded on demo-profile-001
    expect(rawFeed).not.toContain('likedYou');
    expect(rawFeed).not.toContain('hasLiked');
    expect(rawFeed).not.toContain('incoming');
    expect(rawFeed).not.toContain('userId');

    const profileRes = await request(app).get('/api/v1/profiles/profile-002');
    expect(profileRes.status).toBe(200);
    expect(profileRes.body.data.userId).toBeUndefined();
    expect(JSON.stringify(profileRes.body)).not.toContain('liked');

    const matchesRes = await request(app).get('/api/v1/matches');
    expect(matchesRes.status).toBe(200);
    expect(matchesRes.body.data.matches).toEqual([]);
    expect(matchesRes.body.data.total).toBe(0);
  });

  it('4. LIKE without reciprocal like does not create a match', async () => {
    // profile-001 (Maya Lin) has NOT liked demo user
    const swipeRes = await request(app)
      .post('/api/v1/swipe')
      .send({ targetProfileId: 'profile-001', action: 'LIKE' });

    expect(swipeRes.status).toBe(200);
    expect(swipeRes.body.data).toEqual({
      success: true,
      action: 'LIKE',
      matched: false,
    });

    const matchesRes = await request(app).get('/api/v1/matches');
    expect(matchesRes.body.data.matches).toHaveLength(0);
  });

  it('5. LIKE with reciprocal like creates a match and returns match details', async () => {
    // profile-002 (Priya Nair) HAS already liked demo user in seed
    const swipeRes = await request(app)
      .post('/api/v1/swipe')
      .send({ targetProfileId: 'profile-002', action: 'LIKE' });

    expect(swipeRes.status).toBe(200);
    expect(swipeRes.body.data.success).toBe(true);
    expect(swipeRes.body.data.action).toBe('LIKE');
    expect(swipeRes.body.data.matched).toBe(true);
    expect(swipeRes.body.data.match).toBeDefined();
    expect(swipeRes.body.data.match.profile.id).toBe('profile-002');
    expect(swipeRes.body.data.match.profile.name).toBe('Priya Nair');

    const matchesRes = await request(app).get('/api/v1/matches');
    expect(matchesRes.status).toBe(200);
    expect(matchesRes.body.data.total).toBe(1);
    expect(matchesRes.body.data.matches[0].profile.id).toBe('profile-002');
  });

  it('6. PASS never creates a match even when target already liked demo user', async () => {
    // profile-002 has liked demo user, but demo user PASSes
    const swipeRes = await request(app)
      .post('/api/v1/swipe')
      .send({ targetProfileId: 'profile-002', action: 'PASS' });

    expect(swipeRes.status).toBe(200);
    expect(swipeRes.body.data).toEqual({
      success: true,
      action: 'PASS',
      matched: false,
    });

    const matchesRes = await request(app).get('/api/v1/matches');
    expect(matchesRes.body.data.matches).toHaveLength(0);
  });

  it('7. Duplicate swipes are rejected with 409 conflict', async () => {
    const first = await request(app)
      .post('/api/v1/swipe')
      .send({ targetProfileId: 'profile-001', action: 'LIKE' });
    expect(first.status).toBe(200);

    const duplicate = await request(app)
      .post('/api/v1/swipe')
      .send({ targetProfileId: 'profile-001', action: 'PASS' });
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.success).toBe(false);
    expect(duplicate.body.error.code).toBe('DUPLICATE_SWIPE');
  });

  it('8. Duplicate matches cannot be created at service or database level', async () => {
    await request(app)
      .post('/api/v1/swipe')
      .send({ targetProfileId: 'profile-002', action: 'LIKE' });

    // Attempting to insert canonical duplicate directly in Postgres fails unique constraint
    await expect(
      prisma.match.create({
        data: {
          userOneId: 'demo-user-001',
          userTwoId: 'user-002',
        },
      }),
    ).rejects.toThrow();

    // Attempting reversed order fails CHECK constraint ("userOneId" < "userTwoId")
    await expect(
      prisma.match.create({
        data: {
          userOneId: 'user-002',
          userTwoId: 'demo-user-001',
        },
      }),
    ).rejects.toThrow();

    const matchesCount = await prisma.match.count();
    expect(matchesCount).toBe(1);
  });

  it('9. Matches endpoint returns only mutual matches and never unmatched incoming likes', async () => {
    // 6 profiles liked demo user in seed; demo user likes only 1 of them (profile-005) and 1 non-reciprocal (profile-001)
    await request(app)
      .post('/api/v1/swipe')
      .send({ targetProfileId: 'profile-001', action: 'LIKE' });
    await request(app)
      .post('/api/v1/swipe')
      .send({ targetProfileId: 'profile-005', action: 'LIKE' });

    const matchesRes = await request(app).get('/api/v1/matches');
    expect(matchesRes.status).toBe(200);
    expect(matchesRes.body.data.total).toBe(1);
    expect(
      matchesRes.body.data.matches.map((m: { profile: { id: string } }) => m.profile.id),
    ).toEqual(['profile-005']);
  });

  it('10. Swipes persist across requests', async () => {
    await request(app)
      .post('/api/v1/swipe')
      .send({ targetProfileId: 'profile-003', action: 'PASS' });
    await request(app)
      .post('/api/v1/swipe')
      .send({ targetProfileId: 'profile-004', action: 'LIKE' });

    const feedRes = await request(app).get('/api/v1/feed?limit=50');
    const ids = feedRes.body.data.profiles.map((p: { id: string }) => p.id);
    expect(ids).not.toContain('profile-003');
    expect(ids).not.toContain('profile-004');
    expect(feedRes.body.data.totalRemaining).toBe(30);
  });

  it('11. Invalid requests return appropriate HTTP 400 / 403 / 404 errors', async () => {
    const invalidAction = await request(app)
      .post('/api/v1/swipe')
      .send({ targetProfileId: 'profile-001', action: 'SUPERLIKE' });
    expect(invalidAction.status).toBe(400);
    expect(invalidAction.body.error.code).toBe('VALIDATION_ERROR');

    const emptyTarget = await request(app)
      .post('/api/v1/swipe')
      .send({ targetProfileId: '', action: 'LIKE' });
    expect(emptyTarget.status).toBe(400);

    const missingProfile = await request(app)
      .post('/api/v1/swipe')
      .send({ targetProfileId: 'non-existent-id', action: 'LIKE' });
    expect(missingProfile.status).toBe(404);
    expect(missingProfile.body.error.code).toBe('NOT_FOUND');

    const selfSwipe = await request(app)
      .post('/api/v1/swipe')
      .send({ targetProfileId: DEMO_USER.profile.id, action: 'LIKE' });
    expect(selfSwipe.status).toBe(403);
    expect(selfSwipe.body.error.code).toBe('SELF_SWIPE_FORBIDDEN');

    const unknownRoute = await request(app).get('/api/v1/does-not-exist');
    expect(unknownRoute.status).toBe(404);
  });

  it('12. Concurrent swipe requests do not create duplicate swipes or duplicate matches', async () => {
    // 12a. Two concurrent swipes by same user on same target profile
    const [res1, res2] = await Promise.all([
      request(app).post('/api/v1/swipe').send({ targetProfileId: 'profile-002', action: 'LIKE' }),
      request(app).post('/api/v1/swipe').send({ targetProfileId: 'profile-002', action: 'LIKE' }),
    ]);

    const statuses = [res1.status, res2.status].sort();
    expect(statuses).toEqual([200, 409]);

    const matchCount = await prisma.match.count();
    expect(matchCount).toBe(1);

    // 12b. Two users (demo-user-001 and user-001) concurrently LIKE each other
    const appUserA = createApp({
      db: prisma,
      resolveUserId: () => DEMO_USER.id,
      enableRequestLogging: false,
    });
    const appUserB = createApp({
      db: prisma,
      resolveUserId: () => 'user-001',
      enableRequestLogging: false,
    });

    const [swipeAtoB, swipeBtoA] = await Promise.all([
      request(appUserA)
        .post('/api/v1/swipe')
        .send({ targetProfileId: 'profile-001', action: 'LIKE' }),
      request(appUserB)
        .post('/api/v1/swipe')
        .send({ targetProfileId: DEMO_USER.profile.id, action: 'LIKE' }),
    ]);

    expect(swipeAtoB.status).toBe(200);
    expect(swipeBtoA.status).toBe(200);
    // Exactly one of the concurrent requests sees matched: true, and exactly 1 Match row exists
    const matchedFlags = [swipeAtoB.body.data.matched, swipeBtoA.body.data.matched];
    expect(matchedFlags.filter(Boolean)).toHaveLength(1);

    const totalMatches = await prisma.match.count();
    expect(totalMatches).toBe(2); // 1 from profile-002 + 1 from profile-001
  });
});
