# Coy Discover 1

A privacy-first, swipe-based dating app. You swipe on people, and **nobody ever finds out who liked them until the like is mutual**.

Built as a full-stack TypeScript project: a Next.js website, an Express API and a PostgreSQL database.

> New to the project? Read **[docs/EXPLAINED_SIMPLY.md](docs/EXPLAINED_SIMPLY.md)** first. It explains the problem, the idea and how everything works in plain words.

---

## What it does

| Feature                   | What you get                                                                                                                                  |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Swipe deck                | One profile card at a time. Drag the card (touch or mouse) or use the Like / Pass buttons and the arrow keys.                                 |
| Private likes             | A like is invisible to the other person until they like you back. The API never sends anyone's incoming likes.                                |
| Mutual matches            | A match is created only when both people liked each other, followed by an "It's a Match!" screen.                                             |
| Matches list              | All your matches, newest conversation first, with a last-message preview and an unread badge.                                                 |
| Chat                      | Message any match. Messages are saved, shown in order, and marked as read when you open the chat.                                             |
| Filters                   | Narrow Discover by age range, city and interests.                                                                                             |
| Unmatch, block and report | Remove a match and its chat, block someone so they never appear again, or report them (a report also blocks). The other person is never told. |
| My Profile                | View and edit your own name, age, bio, city, college, interests and photo.                                                                    |
| Never repeats             | A profile you have swiped on never appears again. Swipes, matches and chats survive page reloads.                                             |
| Demo chat partner         | With `DEMO_AUTO_REPLY="true"` your matches greet you and answer, so you can try chat on your own.                                             |

Bundled sample data: 33 profiles, 6 of whom have already liked the demo user (Alex Mercer), so matches are easy to try.

---

## Quick start (first time)

You need **Node.js 20 or newer** and **PostgreSQL 15 or newer** (or Docker). Check with `node -v`.

```bash
# 1. Get the code and go into the folder
git clone https://github.com/preethiyadav6626/Coy-discover-1.git
cd Coy-discover-1

# 2. Install all dependencies
npm install

# 3. Create your settings file (.env) from the template
npm run setup:env

# 4. Start PostgreSQL (pick ONE of the two options below)
docker compose up -d            # option A: Docker (also run the test-database line below)
#                                 option B: use PostgreSQL you installed yourself (see docs/SETUP.md)

# 5. Create the test database (used only by automated tests)
docker compose exec postgres createdb -U coy_user coy_discover_test

# 6. Create the tables and load the sample profiles
npm run db:setup

# 7. Run the app
npm run dev
```

Open **http://localhost:3000**. The API runs on http://localhost:4000/api/v1 and its interactive documentation is at http://localhost:4000/api/v1/docs.

Using your own PostgreSQL instead of Docker, or on Windows? Follow **[docs/SETUP.md](docs/SETUP.md)** step by step, including fixes for the most common first-run errors.

### Every day after that

```bash
npm run dev          # start the app
npm run db:reset     # put the demo back to a clean start (clears swipes, matches, chats, blocks)
```

### Try it in two minutes

1. Open http://localhost:3000 and swipe with the arrow keys or buttons.
2. Like **Priya Nair**, **Aria Sharma** or anyone else who already liked you. You get the match screen.
3. Press **Send a message**, write something and watch the demo partner answer.
4. Go back to Discover, press **Filters** and pick an age range.
5. Open **Profile**, change your bio and save.

---

## Settings (`.env`)

Every setting lives in the `.env` file at the project root. Nothing is hard-coded in the code. `npm run setup:env` creates it from `.env.example`.

| Variable                                          | Used by       | Meaning                                                                 |
| ------------------------------------------------- | ------------- | ----------------------------------------------------------------------- |
| `DATABASE_URL`                                    | API, Prisma   | Connection string of the main database                                  |
| `TEST_DATABASE_URL`                               | API tests     | A **separate** database the tests wipe. Must differ from `DATABASE_URL` |
| `NODE_ENV`                                        | API           | `development`, `test` or `production`                                   |
| `PORT`                                            | API           | Port the API listens on (4000)                                          |
| `CORS_ORIGIN`                                     | API           | Website address(es) allowed to call the API, comma separated            |
| `DEMO_USER_ID`                                    | API           | Who "you" are, since there is no login (`demo-user-001`)                |
| `DEMO_AUTO_REPLY`                                 | API           | `true` = matched demo people greet and reply in chat                    |
| `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX_REQUESTS` | API           | Request limits per client                                               |
| `NEXT_PUBLIC_API_URL`                             | Website       | Where the website finds the API                                         |
| `NEXT_PUBLIC_DEMO_USER_NAME`                      | Website       | Name shown in the header                                                |
| `PLAYWRIGHT_BASE_URL`                             | Browser tests | Website address the browser tests open                                  |

---

## Commands

| Command                           | What it does                                                          |
| --------------------------------- | --------------------------------------------------------------------- |
| `npm run dev`                     | Start the API and the website together                                |
| `npm run build`                   | Build everything for production                                       |
| `npm run setup:env`               | Create `.env` from `.env.example` (never overwrites)                  |
| `npm run db:setup`                | Generate the Prisma client, create the tables, load sample data       |
| `npm run db:migrate`              | Create or update the tables only                                      |
| `npm run db:seed`                 | Add or refresh the 33 sample profiles                                 |
| `npm run db:reset`                | Clear all swipes, matches, chats, blocks and reports, then re-seed    |
| `npm run db:studio`               | Open a browser view of the database                                   |
| `npm run typecheck`               | Check all TypeScript                                                  |
| `npm run lint` / `npm run format` | Check code quality / auto-format                                      |
| `npm test`                        | Backend and frontend tests                                            |
| `npm run test:api`                | Backend tests only (needs the test database)                          |
| `npm run test:web`                | Frontend component tests only                                         |
| `npm run test:e2e`                | Browser tests (the app must be running; run `npm run db:reset` first) |

---

## How it fits together

```
Browser  ->  Next.js website  ->  Express API  ->  PostgreSQL
            (React, TanStack      (routes ->        (Prisma)
             Query, Zustand)       controllers ->
                                   services ->
                                   repositories)
```

```
coy-discover/
├── apps/
│   ├── api/                 Express REST API
│   │   ├── src/
│   │   │   ├── config/        settings (.env), database, API docs
│   │   │   ├── middleware/    who you are, validation, errors, rate limit
│   │   │   ├── routes/        URL -> controller wiring
│   │   │   ├── controllers/   read the request, call a service, send the reply
│   │   │   ├── services/      the rules (matching, chat, block, filters)
│   │   │   ├── repositories/  every database query lives here
│   │   │   └── utils/         errors, logger
│   │   └── tests/             unit + integration tests
│   └── web/                 Next.js website
│       ├── src/app/           pages: /discover /matches /matches/[id] /profile
│       ├── src/components/    discover, chat, matches, safety, layout, ui
│       ├── src/hooks/         data fetching (TanStack Query)
│       ├── src/services/      calls to the API
│       ├── src/store/         small UI state (Zustand)
│       └── tests/             component tests + browser (Playwright) tests
├── packages/shared/         types, constants and Zod rules used by both apps
├── prisma/                  schema, SQL migrations, seed data
├── docs/                    guides (see below)
├── scripts/                 first-run helper
├── docker-compose.yml       PostgreSQL for local development
└── Dockerfile               production image of the API
```

### The privacy promise, in code

- Swipes are stored, but **no endpoint ever returns incoming likes**. The feed, profiles, matches and chat only expose people you matched with.
- When you like someone, the API checks inside **one database transaction** whether they already liked you. If yes, it creates the match. If not, nothing visible happens.
- A database rule keeps each pair of people to **one match** even if both tap Like at the same instant.
- Blocking, reporting and unmatching are **silent**: the other person is never told.

---

## API at a glance

Base URL `http://localhost:4000/api/v1` (live docs at `/docs`). Full details: **[docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md)**.

| Method and path                                     | Purpose                                                      |
| --------------------------------------------------- | ------------------------------------------------------------ |
| `GET /health`                                       | API and database status                                      |
| `GET /feed?minAge&maxAge&city&interests&page&limit` | Profiles you have not swiped on (filters optional)           |
| `GET /feed/filter-options`                          | Cities, interests and age range to offer in the filter sheet |
| `POST /swipe`                                       | Like or pass; says whether it made a match                   |
| `GET /matches`                                      | Your matches with last message and unread count              |
| `DELETE /matches/:id`                               | Unmatch (removes the chat)                                   |
| `GET /matches/:id/messages`                         | A match and its messages                                     |
| `POST /matches/:id/messages`                        | Send a message                                               |
| `POST /matches/:id/read`                            | Mark the other person's messages as read                     |
| `GET /profiles/:id`                                 | Public profile                                               |
| `POST /profiles/:id/block`                          | Block a profile                                              |
| `POST /profiles/:id/report`                         | Report (and block) a profile                                 |
| `GET /me`, `PATCH /me`                              | Read or edit your own profile                                |

---

## Tests

| Layer                                        | Tool                    | Count |
| -------------------------------------------- | ----------------------- | ----- |
| Backend unit + integration (real PostgreSQL) | Vitest, Supertest       | 33    |
| Frontend components                          | Vitest, Testing Library | 22    |
| Browser end-to-end                           | Playwright              | 18    |

Details and how to run them: **[docs/TESTING.md](docs/TESTING.md)**.

---

## Documentation

| File                                                   | What is inside                                                       |
| ------------------------------------------------------ | -------------------------------------------------------------------- |
| [docs/EXPLAINED_SIMPLY.md](docs/EXPLAINED_SIMPLY.md)   | The whole project explained in plain words, from problem to solution |
| [docs/SETUP.md](docs/SETUP.md)                         | First-time setup on Windows, macOS and Linux, plus troubleshooting   |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)           | Design decisions and how a request flows                             |
| [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) | Every endpoint with examples                                         |
| [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md)     | Every table and rule                                                 |
| [docs/TESTING.md](docs/TESTING.md)                     | What is tested and how to run it                                     |

---

## Docker and production

```bash
docker compose up -d                 # PostgreSQL only (development)
docker build -t coy-discover-api .   # API image
docker run --env-file .env -p 4000:4000 coy-discover-api
```

For a production run: set the variables in `.env`, run `npm run build`, run `npm run db:migrate`, then start the API with `node apps/api/dist/server.js` and the website with `npm run start --workspace=@coy/web`.

---

## Scope notes

- There is no sign-up or login. The app assumes one signed-in demo user (set by `DEMO_USER_ID`). The identity step is a single middleware, so real authentication can replace it in one place.
- Profile photos are placeholder illustrations bundled with the website.
- Chat refreshes every three seconds while a chat is open. It is not real-time push.
