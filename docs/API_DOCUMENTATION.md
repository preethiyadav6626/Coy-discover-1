# API documentation

Base URL: `http://localhost:4000/api/v1`. Interactive docs: `http://localhost:4000/api/v1/docs`.

There is no login. Every request is made as the demo user from `DEMO_USER_ID`.

## Response format

Success:

```json
{ "success": true, "data": {} }
```

Error:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request payload or parameters",
    "details": [{ "path": "minAge", "message": "..." }]
  }
}
```

| Status | Code                                            | When                               |
| ------ | ----------------------------------------------- | ---------------------------------- |
| 400    | `VALIDATION_ERROR`                              | Bad or missing input               |
| 403    | `SELF_SWIPE_FORBIDDEN`, `SELF_ACTION_FORBIDDEN` | Acting on your own profile         |
| 404    | `NOT_FOUND`                                     | Unknown profile or not your match  |
| 409    | `DUPLICATE_SWIPE`                               | You already swiped on that profile |
| 429    | `RATE_LIMIT_EXCEEDED`                           | Too many requests                  |
| 500    | `INTERNAL_SERVER_ERROR`, `DATABASE_ERROR`       | Server problem                     |

## Health

`GET /health` returns `{ "status": "ok", "database": "connected", ... }` (HTTP 503 and `degraded` when the database is down).

## Feed

### `GET /feed`

Profiles you have not swiped on and have not blocked. Never includes your own profile.

| Query              | Type             | Default | Meaning                                       |
| ------------------ | ---------------- | ------- | --------------------------------------------- |
| `page`             | integer          | 1       | Page number                                   |
| `limit`            | integer 1 to 50  | 20      | Page size                                     |
| `minAge`, `maxAge` | integer 18 to 99 | none    | Age range (`minAge` must not exceed `maxAge`) |
| `city`             | string           | none    | Exact city, letter case ignored               |
| `interests`        | comma list       | none    | Has **any** of these interests                |

```json
{
  "success": true,
  "data": {
    "profiles": [
      {
        "id": "profile-001",
        "name": "Maya Lin",
        "age": 23,
        "photo": "/images/profiles/profile-01.svg",
        "bio": "...",
        "city": "San Francisco",
        "college": "Stanford University",
        "interests": ["Ceramics", "Vinyl"],
        "createdAt": "..."
      }
    ],
    "pagination": { "page": 1, "limit": 20, "totalRemaining": 32, "hasMore": true },
    "totalRemaining": 32
  }
}
```

`totalRemaining` counts everything that matches the filters, not just this page.

### `GET /feed/filter-options`

```json
{
  "success": true,
  "data": {
    "cities": ["Oakland", "Seattle"],
    "interests": ["Baking", "Chess"],
    "minAge": 21,
    "maxAge": 30
  }
}
```

Built from the profiles you can still see. `minAge` and `maxAge` are `null` when none are left.

## Swipe

### `POST /swipe`

```json
{ "targetProfileId": "profile-002", "action": "LIKE" }
```

`action` is `LIKE` or `PASS`. Response when it makes a match:

```json
{
  "success": true,
  "data": {
    "success": true,
    "action": "LIKE",
    "matched": true,
    "match": { "id": "...", "matchedAt": "...", "profile": {} }
  }
}
```

Otherwise `"matched": false` and there is no `match`. Swiping on the same profile twice returns 409.

## Matches

### `GET /matches`

Only mutual matches, newest activity first. Each item has `unreadCount` (messages from them you have not opened) and `lastMessage` (`{ body, createdAt, fromMe }` or `null`).

```json
{
  "success": true,
  "data": {
    "total": 1,
    "matches": [
      {
        "id": "...",
        "matchedAt": "...",
        "profile": {},
        "unreadCount": 1,
        "lastMessage": { "body": "Hey! Glad we matched", "createdAt": "...", "fromMe": false }
      }
    ]
  }
}
```

### `DELETE /matches/:id`

Unmatch. Deletes the match and its chat. Returns `{ "unmatched": true }`. A match that is not yours or no longer exists returns 404. The other person is not told.

### `GET /matches/:id/messages`

```json
{
  "success": true,
  "data": {
    "match": {},
    "messages": [
      {
        "id": "...",
        "matchId": "...",
        "body": "Hi",
        "createdAt": "...",
        "fromMe": true,
        "readAt": null
      }
    ]
  }
}
```

### `POST /matches/:id/messages`

```json
{ "body": "Hello!" }
```

The text is trimmed and must be 1 to 1000 characters. Returns 201 with the saved message. With `DEMO_AUTO_REPLY=true` the demo partner also answers.

### `POST /matches/:id/read`

Marks everything the other person sent as read. Returns `{ "marked": <number> }`.

## Profiles

### `GET /profiles/:id`

A public profile. Never includes the internal user id.

### `POST /profiles/:id/block`

Blocks the profile: it never appears in your feed again and any match with that person (and its chat) is removed. Calling it again is harmless. Returns `{ "blocked": true }`. Your own profile returns 403.

### `POST /profiles/:id/report`

```json
{ "reason": "HARASSMENT", "details": "Optional, up to 500 characters" }
```

`reason` is one of `SPAM`, `FAKE_PROFILE`, `INAPPROPRIATE`, `HARASSMENT`, `OTHER`. A report also blocks. Returns 201 with `{ "reported": true, "blocked": true }`.

## My profile

### `GET /me`

Your own public profile.

### `PATCH /me`

Send only the fields you want to change. At least one is required.

| Field             | Rule                                                |
| ----------------- | --------------------------------------------------- |
| `name`            | 1 to 60 characters                                  |
| `age`             | 18 to 99                                            |
| `bio`             | 1 to 300 characters                                 |
| `city`, `college` | Text (up to 80 and 120) or `null` to clear          |
| `interests`       | Up to 8 items, each 1 to 30 characters              |
| `photo`           | A site path starting with `/` or an `https://` link |

Returns the updated profile.

## Privacy guarantee

No endpoint returns, hints at, or counts incoming likes that are not mutual. The response shapes above are the complete list of what the API ever exposes.
