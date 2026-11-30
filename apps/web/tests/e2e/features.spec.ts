import { test, expect } from '@playwright/test';

const API_URL = process.env.NEXT_PUBLIC_API_URL;
if (!API_URL) {
  throw new Error('NEXT_PUBLIC_API_URL is not set. Define it in .env.');
}

// These tests share one database and run in order. Start from a fresh demo: `npm run db:reset`.
test.describe.configure({ mode: 'serial' });

let matchId = '';
let matchName = '';

test.describe('Filters, chat, safety and profile', () => {
  test('1. Filter sheet narrows the Discover deck', async ({ page }) => {
    await page.goto('/discover');
    await expect(page.getByText(/profiles remaining/)).toBeVisible();
    const before = await page.getByText(/profiles remaining/).innerText();

    await page.getByTestId('open-filters').click();
    await page.getByLabel('Minimum age').fill('22');
    await page.getByLabel('Maximum age').fill('23');
    await page.getByTestId('apply-filters').click();

    await expect(page.getByTestId('open-filters')).toContainText('1');
    await expect(page.getByText(/profiles remaining/)).not.toHaveText(before);

    await page.getByTestId('open-filters').click();
    await page.getByRole('button', { name: 'Reset' }).click();
    await expect(page.getByText(/profiles remaining/)).toHaveText(before);
  });

  test('2. Impossible filters show a clear message with a way out', async ({ page }) => {
    await page.goto('/discover');
    await page.getByTestId('open-filters').click();
    await page.getByLabel('Minimum age').fill('98');
    await page.getByLabel('Maximum age').fill('99');
    await page.getByTestId('apply-filters').click();

    await expect(page.getByTestId('no-filter-results')).toBeVisible();
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await expect(page.getByText(/profiles remaining/)).toBeVisible();
  });

  test('3. A match opens a chat where messages are saved and answered', async ({
    page,
    request,
  }) => {
    // profile-017 liked the demo user in the seed: liking her back makes a match.
    const swipe = await request.post(`${API_URL}/swipe`, {
      data: { targetProfileId: 'profile-017', action: 'LIKE' },
    });
    expect(swipe.ok()).toBe(true);
    const { data } = await swipe.json();
    expect(data.matched).toBe(true);
    matchId = data.match.id;
    matchName = data.match.profile.name;

    await page.goto('/matches');
    const card = page.getByRole('article', { name: `Match with ${matchName}` });
    await expect(card.getByTestId('unread-badge')).toBeVisible();
    await card.click();

    await expect(page.getByTestId('chat-thread')).toBeVisible();
    await expect(page.getByTestId('message-theirs').first()).toBeVisible();

    await page.getByTestId('message-input').fill('Hello from the test!');
    await page.getByTestId('send-message').click();
    await expect(page.getByText('Hello from the test!')).toBeVisible();
    // the demo partner answers
    await expect(page.getByTestId('message-theirs')).toHaveCount(2, { timeout: 10_000 });

    // saved: still there after a reload
    await page.reload();
    await expect(page.getByText('Hello from the test!')).toBeVisible();

    // reading the chat clears the unread badge
    await page.goto('/matches');
    const sameCard = page.getByRole('article', { name: `Match with ${matchName}` });
    await expect(sameCard.getByTestId('match-preview')).toBeVisible();
    await expect(sameCard.getByTestId('unread-badge')).toHaveCount(0);
  });

  test('4. Unmatching removes the match', async ({ page }) => {
    await page.goto(`/matches/${matchId}`);
    await page.getByTestId('chat-menu').click();
    await page.getByTestId('unmatch-btn').click();
    await expect(page.getByRole('status')).toContainText('unmatched');
    await page.getByRole('button', { name: 'Done' }).click();

    await expect(page).toHaveURL(/\/matches$/);
    await expect(page.getByRole('article', { name: `Match with ${matchName}` })).toHaveCount(0);
  });

  test('5. Blocking from Discover removes that person for good', async ({ page }) => {
    await page.goto('/discover');
    const reportButton = page.getByTestId('report-block-btn');
    const label = await reportButton.innerText();
    const name = label.replace('Report or block ', '');

    await reportButton.click();
    await page.getByTestId('block-btn').click();
    await expect(page.getByRole('status')).toContainText('blocked');
    await page.getByRole('button', { name: 'Done' }).click();

    await page.reload();
    await expect(page.getByTestId('report-block-btn')).not.toHaveText(`Report or block ${name}`);
  });

  test('6. Reporting also blocks', async ({ page }) => {
    await page.goto('/discover');
    await page.getByTestId('report-block-btn').click();
    await page.getByTestId('safety-dialog').getByRole('button', { name: 'Report…' }).click();
    await page.getByLabel('Harassment').check();
    await page.getByTestId('submit-report').click();
    await expect(page.getByRole('status')).toContainText('reported and blocked');
  });

  test('7. My Profile can be edited and the change is saved', async ({ page }) => {
    await page.goto('/profile');
    await expect(page.getByTestId('profile-page')).toBeVisible();
    await expect(page.getByLabel('Bio')).not.toHaveValue('');

    await page.getByLabel('Bio').fill('Updated by the browser test');
    await page.getByLabel(/Interests/).fill('Chess, Cooking');
    await page.getByTestId('save-profile').click();
    await expect(page.getByTestId('profile-saved')).toBeVisible();

    await page.reload();
    await expect(page.getByLabel('Bio')).toHaveValue('Updated by the browser test');
    await expect(page.getByLabel(/Interests/)).toHaveValue('Chess, Cooking');
  });

  test('8. My Profile shows a clear error for a bad photo link', async ({ page }) => {
    await page.goto('/profile');
    await expect(page.getByTestId('profile-page')).toBeVisible();
    await page.getByLabel('Photo link').fill('javascript:alert(1)');
    await page.getByTestId('save-profile').click();
    await expect(page.getByTestId('profile-error')).toContainText('photo');
  });
});
