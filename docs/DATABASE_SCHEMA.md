# Database schema

PostgreSQL, managed with Prisma. The source of truth is `prisma/schema.prisma`; the SQL lives in `prisma/migrations/`.

```
User 1---1 Profile
User 1---* Swipe *---1 Profile (target)
User *---* User         through Match (canonical order)
Match 1---* Message *---1 User (sender)
User 1---* Block *---1 Profile (target)
User 1---* Report *---1 Profile (target)
```

## Tables

### User

| Column               | Type      | Notes            |
| -------------------- | --------- | ---------------- |
| id                   | TEXT      | Primary key      |
| name                 | TEXT      | Required         |
| email                | TEXT      | Unique, optional |
| createdAt, updatedAt | TIMESTAMP |                  |

### Profile

| Column               | Type      | Notes                                             |
| -------------------- | --------- | ------------------------------------------------- |
| id                   | TEXT      | Primary key                                       |
| userId               | TEXT      | Unique, optional (sample profiles without a user) |
| name                 | TEXT      | Required                                          |
| age                  | INTEGER   | Required                                          |
| photo                | TEXT      | Required (site path or https link)                |
| bio                  | TEXT      | Required                                          |
| city, college        | TEXT      | Optional                                          |
| interests            | TEXT[]    | List of hobbies                                   |
| createdAt, updatedAt | TIMESTAMP | Index on createdAt                                |

### Swipe

| Column          | Type      | Notes                  |
| --------------- | --------- | ---------------------- |
| id              | TEXT      | Primary key            |
| swiperId        | TEXT      | Foreign key to User    |
| targetProfileId | TEXT      | Foreign key to Profile |
| action          | ENUM      | `LIKE` or `PASS`       |
| createdAt       | TIMESTAMP |                        |

Unique on `(swiperId, targetProfileId)`: you can swipe on a profile only once. Index on `(targetProfileId, action)`.

### Match

| Column               | Type      | Notes                |
| -------------------- | --------- | -------------------- |
| id                   | TEXT      | Primary key          |
| userOneId, userTwoId | TEXT      | Foreign keys to User |
| createdAt            | TIMESTAMP |                      |

`CHECK (userOneId < userTwoId)` plus a unique index on the pair, so a pair has at most one match.

### Message

| Column    | Type      | Notes                                       |
| --------- | --------- | ------------------------------------------- |
| id        | TEXT      | Primary key                                 |
| matchId   | TEXT      | Foreign key to Match, `ON DELETE CASCADE`   |
| senderId  | TEXT      | Foreign key to User                         |
| body      | TEXT      | 1 to 1000 characters (checked by the API)   |
| readAt    | TIMESTAMP | Empty until the other person opens the chat |
| createdAt | TIMESTAMP | Index on `(matchId, createdAt)`             |

### Block

| Column          | Type      | Notes                  |
| --------------- | --------- | ---------------------- |
| id              | TEXT      | Primary key            |
| blockerId       | TEXT      | Foreign key to User    |
| targetProfileId | TEXT      | Foreign key to Profile |
| createdAt       | TIMESTAMP |                        |

Unique on `(blockerId, targetProfileId)`, so blocking twice is harmless.

### Report

| Column          | Type      | Notes                                                          |
| --------------- | --------- | -------------------------------------------------------------- |
| id              | TEXT      | Primary key                                                    |
| reporterId      | TEXT      | Foreign key to User                                            |
| targetProfileId | TEXT      | Foreign key to Profile                                         |
| reason          | ENUM      | `SPAM`, `FAKE_PROFILE`, `INAPPROPRIATE`, `HARASSMENT`, `OTHER` |
| details         | TEXT      | Optional, up to 500 characters                                 |
| createdAt       | TIMESTAMP |                                                                |

## Migrations

| Migration                    | Adds                                   |
| ---------------------------- | -------------------------------------- |
| `20261129000000_init`        | User, Profile, Swipe, Match            |
| `20261130000000_chat_safety` | Message, Block, Report, `ReportReason` |

Apply with `npm run db:migrate`. The sample data comes from `npm run db:seed`. `npm run db:reset` clears swipes, matches, messages, blocks and reports and re-seeds.
