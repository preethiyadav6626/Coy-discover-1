# Testing

73 automated tests across three layers.

| Layer                                         | Tool                    | Count | Command            |
| --------------------------------------------- | ----------------------- | ----- | ------------------ |
| Backend (unit + integration, real PostgreSQL) | Vitest, Supertest       | 33    | `npm run test:api` |
| Frontend components                           | Vitest, Testing Library | 22    | `npm run test:web` |
| Browser end-to-end                            | Playwright              | 18    | `npm run test:e2e` |

`npm test` runs the first two.

## Before you run them

- **Backend tests** use a separate database. `TEST_DATABASE_URL` must be set in `.env`, must point to a database such as `coy_discover_test`, and must differ from `DATABASE_URL`. The tests wipe that database, and they refuse to start if the setting is missing or equal to the main one.
- **Browser tests** need the API and the website running (`npm run dev`) and a clean demo: run `npm run db:reset` first. They run in a fixed order and change data. Install the browser once with `npx playwright install chromium`.

## Backend (33)

**Unit (4):** canonical user ordering, public profile mapping (no internal ids), self-swipe rejected, unknown profile rejected.

**Core integration (13):** seed is repeatable with 30+ profiles and zero matches; health check; feed excludes your own and swiped profiles; incoming likes never leak; like without a reciprocal like makes no match; reciprocal like makes a match; pass never matches; duplicate swipe returns 409; duplicate matches impossible; matches list shows only mutual matches; swipes persist; bad input returns 400/403/404; concurrent likes create at most one match.

**Features integration (16):**

- Filters: age range, city (letter case ignored), interests, invalid range returns 400, filter options.
- Chat: send and list in order, empty and over-long messages rejected, not-your-match returns 404, unread counts and mark-read, greeting and replies only when `DEMO_AUTO_REPLY` is on.
- Unmatch removes the match and its chat and the person does not come back; unknown match returns 404.
- Block hides the person and removes an existing match; blocking twice is harmless.
- Report stores reason and details and blocks; invalid reason returns 400; self and unknown profile rejected.
- My profile: read, partial update, and five kinds of invalid update rejected.

## Frontend components (22)

Profile card, swipe buttons, empty and no-match states, the match card (link to chat, last-message preview, unread badge, "You:" prefix) and the filter sheet (applies filters, blocks an impossible age range, resets).

## Browser end-to-end (18)

**Discover (10):** deck shows cards, like and pass remove the card, swiped people do not return after a reload, matches tab, tab navigation, keyboard shortcuts, API health, no like leaks in the feed, a real match is created and then removed.

**Features (8):** the filter sheet narrows the deck; impossible filters show a way out; a match opens a chat, messages are saved across a reload, the demo partner answers, and reading clears the unread badge; unmatch removes the card; blocking removes a person; reporting blocks; editing My Profile saves and survives a reload; a bad photo link shows a clear error.

## Quality checks

```bash
npm run typecheck
npm run lint
npm run format:check
```

The same checks run in `.github/workflows/ci.yml` on every push.
