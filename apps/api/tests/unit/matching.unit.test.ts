import { describe, expect, it, vi } from 'vitest';
import { canonicalizeUserIds } from '../../src/repositories/match.repository';
import { toPublicProfile } from '../../src/repositories/profile.repository';
import { SwipeService } from '../../src/services/swipe.service';
import { AppError } from '../../src/utils/AppError';

describe('Matching Engine Unit Tests', () => {
  it('canonicalizeUserIds always orders user IDs lexicographically', () => {
    expect(canonicalizeUserIds('user-b', 'user-a')).toEqual(['user-a', 'user-b']);
    expect(canonicalizeUserIds('user-a', 'user-b')).toEqual(['user-a', 'user-b']);
    expect(canonicalizeUserIds('demo-user-001', 'user-002')).toEqual(['demo-user-001', 'user-002']);
  });

  it('toPublicProfile omits internal userId and preserves only public fields', () => {
    const now = new Date('2026-01-01T00:00:00.000Z');
    const rowWithExtra = {
      id: 'profile-1',
      userId: 'secret-internal-user-id',
      name: 'Priya',
      age: 22,
      photo: '/images/profiles/profile-02.svg',
      bio: 'Architect',
      city: 'Oakland',
      college: 'UC Berkeley',
      interests: ['Architecture'],
      createdAt: now,
    };

    const result = toPublicProfile(rowWithExtra);
    expect(result).toEqual({
      id: 'profile-1',
      name: 'Priya',
      age: 22,
      photo: '/images/profiles/profile-02.svg',
      bio: 'Architect',
      city: 'Oakland',
      college: 'UC Berkeley',
      interests: ['Architecture'],
      createdAt: now.toISOString(),
    });
    expect('userId' in result).toBe(false);
  });

  it('SwipeService rejects swiping on own profile with 403', async () => {
    const profileRepo = {
      findInternalById: vi.fn().mockResolvedValue({
        id: 'demo-profile-001',
        userId: 'demo-user-001',
        name: 'Alex Mercer',
        age: 24,
        photo: '/images/profiles/demo-user.svg',
        bio: 'Designer',
        city: 'SF',
        college: 'UCB',
        interests: ['Design'],
        createdAt: new Date(),
      }),
    };
    const db = { $transaction: vi.fn() };
    const swipeRepo = {};
    const matchRepo = {};

    const service = new SwipeService(
      db as never,
      profileRepo as never,
      swipeRepo as never,
      matchRepo as never,
    );

    await expect(
      service.recordSwipe('demo-user-001', 'demo-profile-001', 'LIKE'),
    ).rejects.toMatchObject({
      statusCode: 403,
      code: 'SELF_SWIPE_FORBIDDEN',
    });
    expect(db.$transaction).not.toHaveBeenCalled();
  });

  it('SwipeService throws 404 when target profile does not exist', async () => {
    const profileRepo = {
      findInternalById: vi.fn().mockResolvedValue(null),
    };
    const service = new SwipeService({} as never, profileRepo as never, {} as never, {} as never);

    await expect(
      service.recordSwipe('demo-user-001', 'missing-profile', 'PASS'),
    ).rejects.toBeInstanceOf(AppError);
  });
});
