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

const prisma = new PrismaClient({ datasources: { db: { url: databaseUrl } } });

// Same database, two app instances: chat partner replies off (default) and on.
const app = createApp({
  db: prisma,
  resolveUserId: () => DEMO_USER.id,
  enableRequestLogging: false,
  autoReply: false,
});
const appWithAutoReply = createApp({
  db: prisma,
  resolveUserId: () => DEMO_USER.id,
  enableRequestLogging: false,
  autoReply: true,
});

// profile-002 has already liked the demo user in the seed, so liking her creates a match.
const LIKER_PROFILE_ID = 'profile-002';

async function resetAndSeed(): Promise<void> {
  await prisma.match.deleteMany();
  await prisma.swipe.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.user.deleteMany();
  await seedDatabase(prisma);
}

async function createMatch(target: typeof app = app): Promise<string> {
  const swipe = await request(target)
    .post('/api/v1/swipe')
    .send({ targetProfileId: LIKER_PROFILE_ID, action: 'LIKE' });
  expect(swipe.body.data.matched).toBe(true);
  return swipe.body.data.match.id as string;
}

interface FeedProfile {
  id: string;
  age: number;
  city: string | null;
  interests: string[];
}

async function fullFeed(): Promise<FeedProfile[]> {
  const res = await request(app).get('/api/v1/feed?limit=50');
  return res.body.data.profiles as FeedProfile[];
}

describe('Feed filters', () => {
  beforeAll(async () => {
    await prisma.$connect();
  }, 30_000);
  beforeEach(resetAndSeed);
  afterAll(async () => {
    await resetAndSeed();
    await prisma.$disconnect();
  });

  it('filters by age range', async () => {
    const all = await fullFeed();
    const expected = all.filter((p) => p.age >= 22 && p.age <= 24).map((p) => p.id);
    expect(expected.length).toBeGreaterThan(0);
    expect(expected.length).toBeLessThan(all.length);

    const res = await request(app).get('/api/v1/feed?limit=50&minAge=22&maxAge=24');
    expect(res.status).toBe(200);
    const ids = res.body.data.profiles.map((p: FeedProfile) => p.id);
    expect(ids.sort()).toEqual(expected.sort());
    expect(res.body.data.totalRemaining).toBe(expected.length);
  });

  it('filters by city, ignoring letter case', async () => {
    const all = await fullFeed();
    const city = all.find((p) => p.city)?.city as string;
    const expected = all.filter((p) => p.city === city).length;

    const res = await request(app).get(
      `/api/v1/feed?limit=50&city=${encodeURIComponent(city.toUpperCase())}`,
    );
    expect(res.status).toBe(200);
    expect(res.body.data.profiles).toHaveLength(expected);
    expect(res.body.data.profiles.every((p: FeedProfile) => p.city === city)).toBe(true);
  });

  it('filters by interests (any of the chosen ones)', async () => {
    const all = await fullFeed();
    const interest = all[0]?.interests[0] as string;
    const expected = all.filter((p) => p.interests.includes(interest)).length;

    const res = await request(app).get(
      `/api/v1/feed?limit=50&interests=${encodeURIComponent(`${interest},Nonexistent Hobby`)}`,
    );
    expect(res.status).toBe(200);
    expect(res.body.data.profiles).toHaveLength(expected);
    expect(res.body.data.profiles.every((p: FeedProfile) => p.interests.includes(interest))).toBe(
      true,
    );
  });

  it('rejects an impossible age range with 400', async () => {
    const res = await request(app).get('/api/v1/feed?minAge=40&maxAge=20');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns filter options built from the profiles you can still see', async () => {
    const res = await request(app).get('/api/v1/feed/filter-options');
    expect(res.status).toBe(200);
    const { cities, interests, minAge, maxAge } = res.body.data;
    expect(cities.length).toBeGreaterThan(1);
    expect(interests.length).toBeGreaterThan(5);
    expect(minAge).toBeLessThanOrEqual(maxAge);
    expect([...cities].sort((a: string, b: string) => a.localeCompare(b))).toEqual(cities);
  });
});

describe('Chat with matches', () => {
  beforeAll(async () => {
    await prisma.$connect();
  }, 30_000);
  beforeEach(resetAndSeed);
  afterAll(async () => {
    await resetAndSeed();
    await prisma.$disconnect();
  });

  it('sends and lists messages for a match, in order', async () => {
    const matchId = await createMatch();

    const first = await request(app)
      .post(`/api/v1/matches/${matchId}/messages`)
      .send({ body: '  Hi there  ' });
    expect(first.status).toBe(201);
    expect(first.body.data.body).toBe('Hi there');
    expect(first.body.data.fromMe).toBe(true);
    await request(app).post(`/api/v1/matches/${matchId}/messages`).send({ body: 'Second' });

    const convo = await request(app).get(`/api/v1/matches/${matchId}/messages`);
    expect(convo.status).toBe(200);
    expect(convo.body.data.match.profile.id).toBe(LIKER_PROFILE_ID);
    expect(convo.body.data.messages.map((m: { body: string }) => m.body)).toEqual([
      'Hi there',
      'Second',
    ]);
  });

  it('rejects empty and over-long messages with 400', async () => {
    const matchId = await createMatch();
    const empty = await request(app)
      .post(`/api/v1/matches/${matchId}/messages`)
      .send({ body: '   ' });
    expect(empty.status).toBe(400);
    const long = await request(app)
      .post(`/api/v1/matches/${matchId}/messages`)
      .send({ body: 'x'.repeat(1001) });
    expect(long.status).toBe(400);
  });

  it('returns 404 for a match that does not exist or is not yours', async () => {
    const missing = await request(app).get('/api/v1/matches/nope/messages');
    expect(missing.status).toBe(404);

    const someoneElse = await prisma.match.create({
      data: { userOneId: 'user-001', userTwoId: 'user-002' },
    });
    const res = await request(app)
      .post(`/api/v1/matches/${someoneElse.id}/messages`)
      .send({ body: 'hi' });
    expect(res.status).toBe(404);
  });

  it('tracks unread messages and clears them when the chat is read', async () => {
    const matchId = await createMatch(appWithAutoReply);

    const before = await request(app).get('/api/v1/matches');
    expect(before.body.data.matches[0].unreadCount).toBe(1);
    expect(before.body.data.matches[0].lastMessage.fromMe).toBe(false);

    const read = await request(app).post(`/api/v1/matches/${matchId}/read`);
    expect(read.status).toBe(200);
    expect(read.body.data.marked).toBe(1);

    const after = await request(app).get('/api/v1/matches');
    expect(after.body.data.matches[0].unreadCount).toBe(0);
  });

  it('demo chat partner greets on match and replies to messages only when enabled', async () => {
    const quietMatch = await createMatch(app);
    const quiet = await request(app).get(`/api/v1/matches/${quietMatch}/messages`);
    expect(quiet.body.data.messages).toHaveLength(0);

    await resetAndSeed();
    const matchId = await createMatch(appWithAutoReply);
    await request(appWithAutoReply)
      .post(`/api/v1/matches/${matchId}/messages`)
      .send({ body: 'Hello!' });
    const convo = await request(app).get(`/api/v1/matches/${matchId}/messages`);
    const fromMe = convo.body.data.messages.map((m: { fromMe: boolean }) => m.fromMe);
    expect(fromMe).toEqual([false, true, false]);
  });
});

describe('Unmatch, block and report', () => {
  beforeAll(async () => {
    await prisma.$connect();
  }, 30_000);
  beforeEach(resetAndSeed);
  afterAll(async () => {
    await resetAndSeed();
    await prisma.$disconnect();
  });

  it('unmatch removes the match and its chat, and the profile does not come back', async () => {
    const matchId = await createMatch(appWithAutoReply);
    expect(await prisma.message.count()).toBe(1);

    const res = await request(app).delete(`/api/v1/matches/${matchId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.unmatched).toBe(true);

    expect((await request(app).get('/api/v1/matches')).body.data.total).toBe(0);
    expect(await prisma.message.count()).toBe(0);
    expect((await fullFeed()).some((p) => p.id === LIKER_PROFILE_ID)).toBe(false);

    const again = await request(app).delete(`/api/v1/matches/${matchId}`);
    expect(again.status).toBe(404);
  });

  it('block hides the profile from the feed and removes an existing match', async () => {
    await createMatch();
    const other = await fullFeed();
    const target = other[0] as FeedProfile;

    const blockMatched = await request(app).post(`/api/v1/profiles/${LIKER_PROFILE_ID}/block`);
    expect(blockMatched.status).toBe(200);
    expect((await request(app).get('/api/v1/matches')).body.data.total).toBe(0);

    const blockFeed = await request(app).post(`/api/v1/profiles/${target.id}/block`);
    expect(blockFeed.status).toBe(200);
    expect((await fullFeed()).some((p) => p.id === target.id)).toBe(false);

    // blocking twice is harmless
    const twice = await request(app).post(`/api/v1/profiles/${target.id}/block`);
    expect(twice.status).toBe(200);
    expect(await prisma.block.count({ where: { targetProfileId: target.id } })).toBe(1);
  });

  it('report stores the report, blocks the profile and validates input', async () => {
    const bad = await request(app)
      .post('/api/v1/profiles/profile-003/report')
      .send({ reason: 'NOT_A_REASON' });
    expect(bad.status).toBe(400);

    const res = await request(app)
      .post('/api/v1/profiles/profile-003/report')
      .send({ reason: 'SPAM', details: 'Sent me links' });
    expect(res.status).toBe(201);
    expect(res.body.data).toEqual({ reported: true, blocked: true });

    const report = await prisma.report.findFirst({ where: { targetProfileId: 'profile-003' } });
    expect(report?.reason).toBe('SPAM');
    expect(report?.details).toBe('Sent me links');
    expect((await fullFeed()).some((p) => p.id === 'profile-003')).toBe(false);
  });

  it('cannot block or report yourself, or a profile that does not exist', async () => {
    const self = await request(app).post(`/api/v1/profiles/${DEMO_USER.profile.id}/block`);
    expect(self.status).toBe(403);
    const selfReport = await request(app)
      .post(`/api/v1/profiles/${DEMO_USER.profile.id}/report`)
      .send({ reason: 'OTHER' });
    expect(selfReport.status).toBe(403);
    const missing = await request(app).post('/api/v1/profiles/does-not-exist/block');
    expect(missing.status).toBe(404);
  });
});

describe('My profile', () => {
  beforeAll(async () => {
    await prisma.$connect();
  }, 30_000);
  beforeEach(resetAndSeed);
  afterAll(async () => {
    await resetAndSeed();
    await prisma.$disconnect();
  });

  it('returns and updates your own profile', async () => {
    const me = await request(app).get('/api/v1/me');
    expect(me.status).toBe(200);
    expect(me.body.data.id).toBe(DEMO_USER.profile.id);
    expect(me.body.data).not.toHaveProperty('userId');

    const res = await request(app)
      .patch('/api/v1/me')
      .send({ bio: '  New bio  ', interests: ['Chess', 'Cooking'], city: null });
    expect(res.status).toBe(200);
    expect(res.body.data.bio).toBe('New bio');
    expect(res.body.data.interests).toEqual(['Chess', 'Cooking']);
    expect(res.body.data.city).toBeNull();

    const again = await request(app).get('/api/v1/me');
    expect(again.body.data.bio).toBe('New bio');
  });

  it('rejects invalid profile updates with 400', async () => {
    const cases = [
      {},
      { age: 17 },
      { name: '   ' },
      { photo: 'javascript:alert(1)' },
      { interests: Array.from({ length: 9 }, (_, i) => `Hobby ${i}`) },
    ];
    for (const body of cases) {
      const res = await request(app).patch('/api/v1/me').send(body);
      expect(res.status, JSON.stringify(body)).toBe(400);
    }
  });
});
