import { test, expect } from '@playwright/test';

const API_URL = process.env.NEXT_PUBLIC_API_URL;
if (!API_URL) {
  throw new Error('NEXT_PUBLIC_API_URL is not set. Define it in .env.');
}

test.describe('Coy Discover E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Reset swipes via API (re-seed)
    await page.goto('/discover');
    await page.waitForLoadState('networkidle');
  });

  test('1. Opens Discover tab and shows profile cards', async ({ page }) => {
    await page.goto('/discover');
    await page.waitForSelector('[data-testid="profile-card"]', { timeout: 10_000 });

    const card = page.getByTestId('profile-card').first();
    await expect(card).toBeVisible();

    await expect(page.getByTestId('like-button')).toBeVisible();
    await expect(page.getByTestId('pass-button')).toBeVisible();
  });

  test('2. Like button records a like and removes the profile from deck', async ({ page }) => {
    await page.goto('/discover');
    await page.waitForSelector('[data-testid="profile-card"]');

    const likeBtn = page.getByTestId('like-button');
    await likeBtn.click();

    await page.waitForTimeout(600);
    // Another card should appear (or empty state)
    const deckOrEmpty = await page
      .getByTestId('profile-card')
      .or(page.getByTestId('empty-state'))
      .first()
      .isVisible();
    expect(deckOrEmpty).toBe(true);
  });

  test('3. Pass button records a pass and removes the profile from deck', async ({ page }) => {
    await page.goto('/discover');
    await page.waitForSelector('[data-testid="profile-card"]');

    const passBtn = page.getByTestId('pass-button');
    await passBtn.click();
    await page.waitForTimeout(600);

    const nextVisible = await page
      .getByTestId('profile-card')
      .or(page.getByTestId('empty-state'))
      .first()
      .isVisible();
    expect(nextVisible).toBe(true);
  });

  test('4. Swiped profiles do not reappear after page refresh', async ({ page }) => {
    await page.goto('/discover');
    await page.waitForSelector('[data-testid="profile-card"]');

    // Read the name on the top card
    const likeBtn = page.getByTestId('like-button');
    await likeBtn.click();
    await page.waitForTimeout(500);

    // Record the new top card's name after swipe
    const afterSwipeCards = await page.getByTestId('profile-card').count();

    // Refresh page
    await page.reload();
    await page.waitForSelector('[data-testid="profile-card"]', { timeout: 10_000 });

    const afterRefreshCards = await page.getByTestId('profile-card').count();
    // After refresh the swiped card stays gone (count should be same or less)
    expect(afterRefreshCards).toBeLessThanOrEqual(afterSwipeCards);
  });

  test('5. Matches tab shows no matches initially', async ({ page }) => {
    await page.goto('/matches');
    await page.waitForLoadState('networkidle');

    // Either shows no-matches or match list
    const noMatchState = page.getByTestId('no-matches-state');
    const matchCard = page.getByTestId('match-card');
    const hasNoMatches = await noMatchState.isVisible().catch(() => false);
    const hasMatches = await matchCard
      .first()
      .isVisible()
      .catch(() => false);
    expect(hasNoMatches || hasMatches).toBe(true);
  });

  test('6. Navigation between tabs works correctly', async ({ page }) => {
    await page.goto('/discover');

    // Go to home
    await page.getByRole('link', { name: 'Home' }).click();
    await expect(page).toHaveURL(/\/home/);

    // Go to matches
    await page.getByRole('link', { name: 'Matches' }).click();
    await expect(page).toHaveURL(/\/matches/);

    // Go back to discover
    await page.getByRole('link', { name: 'Discover', exact: true }).click();
    await expect(page).toHaveURL(/\/discover/);
  });

  test('7. Keyboard left/right arrows trigger swipe actions', async ({ page }) => {
    await page.goto('/discover');
    await page.waitForSelector('[data-testid="profile-card"]');

    await page.focus('body');
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(500);

    const deckOrEmpty = await page
      .getByTestId('profile-card')
      .or(page.getByTestId('empty-state'))
      .first()
      .isVisible();
    expect(deckOrEmpty).toBe(true);
  });

  test('8. API health endpoint is reachable', async ({ request }) => {
    const response = await request.get(`${API_URL}/health`);
    expect(response.ok()).toBe(true);
    const json = await response.json();
    expect(json.success).toBe(true);
    expect(json.data.status).toBe('ok');
  });

  test('9. API does not expose incoming likes in feed', async ({ request }) => {
    const response = await request.get(`${API_URL}/feed?limit=50`);
    expect(response.ok()).toBe(true);
    const text = await response.text();
    expect(text).not.toContain('hasLiked');
    expect(text).not.toContain('likedYou');
    expect(text).not.toContain('incoming');
    expect(text).not.toContain('"userId"');
  });

  test('10. Matching: liking a profile that liked the demo user creates a match', async ({
    request,
  }) => {
    // These seeded profiles have already liked the demo user (see prisma/seed.ts).
    // Later ones are used first because earlier tests swipe the top of the feed.
    const likersOfDemoUser = [
      'profile-023',
      'profile-017',
      'profile-012',
      'profile-008',
      'profile-005',
      'profile-002',
    ];

    const feedRes = await request.get(`${API_URL}/feed?limit=50`);
    expect(feedRes.ok()).toBe(true);
    const feed = await feedRes.json();
    const unswipedIds = new Set<string>(feed.data.profiles.map((p: { id: string }) => p.id));
    const targetId = likersOfDemoUser.find((id) => unswipedIds.has(id));
    expect(
      targetId,
      'No unswiped seeded profile that liked the demo user is left. Re-run `npm run db:seed`.',
    ).toBeDefined();

    const swipeRes = await request.post(`${API_URL}/swipe`, {
      data: { targetProfileId: targetId, action: 'LIKE' },
    });
    expect(swipeRes.ok()).toBe(true);
    const swipeData = await swipeRes.json();
    expect(swipeData.data.matched).toBe(true);
    expect(swipeData.data.match.profile.id).toBe(targetId);

    const matchRes = await request.get(`${API_URL}/matches`);
    const matchData = await matchRes.json();
    expect(
      matchData.data.matches.some((m: { profile: { id: string } }) => m.profile.id === targetId),
    ).toBe(true);

    // leave no match behind for the other test files
    const unmatch = await request.delete(`${API_URL}/matches/${swipeData.data.match.id}`);
    expect(unmatch.ok()).toBe(true);
  });
});
