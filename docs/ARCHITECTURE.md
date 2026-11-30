# Architecture

## Overview

Coy Discover is an npm-workspaces monorepo with three packages:

| Package       | Purpose                                                                |
| ------------- | ---------------------------------------------------------------------- |
| `@coy/shared` | TypeScript types, constants and Zod validation rules used by both apps |
| `@coy/api`    | Express REST API on PostgreSQL through Prisma                          |
| `@coy/web`    | Next.js (App Router) website                                           |

`@coy/shared` is compiled to `dist/` and both apps import the compiled code. The root scripts (`dev`, `typecheck`, `test`) build it first, so you do not have to remember to.

## How a request flows

```
Browser
  -> Next.js page / component
  -> TanStack Query hook (cache, loading and error states)
  -> services/*.ts (fetch wrapper)
  -> Express route
  -> validateRequest (Zod)  -> controller -> service -> repository -> Prisma -> PostgreSQL
  <- JSON { success, data } or { success: false, error }
```

Layers on the API side:

| Layer        | Folder          | Rule                                                    |
| ------------ | --------------- | ------------------------------------------------------- |
| Routes       | `routes/`       | Map a URL and method to a controller, attach validation |
| Controllers  | `controllers/`  | Read the request, call one service, write the response  |
| Services     | `services/`     | Business rules. No SQL here                             |
| Repositories | `repositories/` | The only code that talks to the database                |
| Middleware   | `middleware/`   | Identity, validation, errors, rate limiting             |

## Key design decisions

### Privacy-first matching

Swipes are stored, but no endpoint returns incoming likes. When you like someone, one database transaction records the swipe, checks whether the other person already liked you and, if so, creates the match. Rows for the two users are locked in a fixed order, so two people liking each other at the same instant create exactly one match and never deadlock.

### Canonical match ordering

Every `Match` row stores the smaller user id first (`userOneId < userTwoId`), enforced by a database CHECK constraint plus a unique index. A pair can therefore only ever have one match.

### Demo identity

There is no login. A single identity middleware sets `req.currentUserId` from `DEMO_USER_ID` in `.env`. Replacing it with real authentication changes one file.

### Blocking and reporting by profile

You see profiles, not users, in Discover, so blocks and reports point at a **profile**. Blocking removes the profile from your feed and deletes any match with that person (and its chat). A report stores the reason and also blocks. Neither action notifies the other person.

### Chat

Messages belong to a match, so deleting a match deletes its chat (foreign key with cascade). A message has an optional `readAt`. Unread count per match is "messages from the other person where `readAt` is empty". The website refreshes an open chat every three seconds.

### Filters

Age range, city (letter case ignored) and interests (a profile matches if it has any chosen interest) are added to the same database query as the swipe/block exclusions, so filtered results and counts are always correct. `GET /feed/filter-options` reads the available cities, interests and ages from the profiles you can still see.

### Settings from `.env` only

The API reads its settings through one Zod schema (`apps/api/src/config/env.ts`) and refuses to start when something required is missing. The website loads the root `.env` through `next.config.ts` and fails the build with a clear message if a required `NEXT_PUBLIC_*` value is missing. Tests use a separate `TEST_DATABASE_URL`, and refuse to run against the main database.

### Demo chat partner

When `DEMO_AUTO_REPLY=true`, a new match gets a greeting from the other person and every message you send gets a canned reply. It exists only so one person can try chat alone. With the flag off, chat is a normal two-sided feature waiting for real second users.

## File structure

```
apps/api/src/
  app.ts, server.ts
  config/        env.ts, database.ts, swagger.ts
  controllers/   feed, swipe, match, profile, safety, me
  middleware/    demoAuth, validateRequest, errorHandler, notFound, rateLimiter
  repositories/  profile, swipe, match, message, safety
  routes/        index.ts + one router per area
  schemas/       re-exports of the shared Zod rules
  services/      feed, swipe, match, message, safety, me, profile, demoReplies
  utils/         AppError, asyncHandler, logger

apps/web/src/
  app/           discover/, matches/, matches/[id]/, profile/, home/
  components/    discover/ (cards, filters, match modal), chat/, matches/, safety/, layout/, ui/
  hooks/         useFeed, useSwipe, useMatches, useChat
  services/      api.ts, profileService.ts, matchService.ts
  store/         uiStore.ts (filters, match modal, swipe feedback)
  lib/           queryClient.ts, utils.ts

packages/shared/src/  constants/, schemas/, types/

prisma/
  schema.prisma
  migrations/    20261129000000_init, 20261130000000_chat_safety
  seed.ts        33 profiles + `--reset` mode
```
