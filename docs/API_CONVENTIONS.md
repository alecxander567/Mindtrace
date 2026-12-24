# API Conventions

Status: applies to every `/api/v1` endpoint, implemented from Phase 1.

## 1. Basics

- Base path: `/api/v1`.
- Content type: `application/json; charset=utf-8` for requests and responses.
- Field naming: `camelCase` in JSON; database columns stay `snake_case`.
- Resource paths: plural nouns (`/people`, `/interactions`).
- IDs: UUID strings, opaque to clients. Never trust a client-supplied owner ID.
- Timestamps: ISO 8601 in UTC with `Z`, e.g. `2026-12-22T09:30:00.000Z`.
- Date-only values: `YYYY-MM-DD`.

## 2. Success responses

Single resource:

```json
{ "data": { "id": "uuid", "displayName": "Alex" } }
```

List with cursor pagination:

```json
{
  "data": [],
  "meta": { "nextCursor": "opaque-cursor", "hasMore": true }
}
```

Empty list:

```json
{ "data": [], "meta": { "nextCursor": null, "hasMore": false } }
```

No content (`DELETE`): `204 No Content` with an empty body.

## 3. Error responses

Every error uses the same shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request contains invalid fields.",
    "details": [
      { "field": "email", "message": "Must be a valid email address." }
    ],
    "requestId": "01J..."
  }
}
```

- `message` is human-readable and safe to display to the user.
- `details` is optional and only for actionable field errors.
- `requestId` correlates the response with server logs.
- Never return stack traces, SQL, file paths, or secrets.

### Error codes

| Code                 | HTTP | Meaning                                                              |
| -------------------- | ---- | -------------------------------------------------------------------- |
| `VALIDATION_ERROR`   | 400  | Malformed or invalid input.                                          |
| `UNAUTHORIZED`       | 401  | Missing, invalid, or expired access token.                            |
| `INVALID_CREDENTIALS`| 401  | Login failed. Use the same message for unknown email and bad password.|
| `FORBIDDEN`          | 403  | Authenticated but not allowed by role or state.                      |
| `NOT_FOUND`          | 404  | Resource missing or not owned by this user.                           |
| `CONFLICT`           | 409  | Unique constraint or state conflict (e.g. duplicate request).        |
| `PAYLOAD_TOO_LARGE`   | 413  | Request body exceeds the limit.                                       |
| `UNSUPPORTED_MEDIA_TYPE` | 415 | Body is not JSON.                                                  |
| `UNPROCESSABLE`       | 422  | Well-formed but violates a business rule.                            |
| `RATE_LIMITED`       | 429  | Too many requests; includes `Retry-After`.                           |
| `INTERNAL_ERROR`     | 500  | Unexpected server error.                                             |
| `AI_PROVIDER_ERROR`  | 502  | Upstream model failure, timeout, or rate limit.                      |
| `AI_OUTPUT_INVALID`  | 502  | Model output failed schema or safety validation.                     |
| `SERVICE_UNAVAILABLE`| 503  | Database or provider unavailable.                                    |

### Ownership and existence

- A resource that exists but belongs to another user returns `404 NOT_FOUND`,
  not `403`, to avoid leaking existence.
- `403 FORBIDDEN` is reserved for authenticated users acting outside their role
  or account state.
- Login errors never reveal whether an email is registered.

## 4. Status codes

`200 OK`, `201 Created`, `204 No Content`, `400`, `401`, `403`, `404`, `409`,
`413`, `415`, `422`, `429`, `500`, `502`, `503`.

## 5. Pagination

- Cursor-based for timelines, history, and other growing lists.
- Query: `?limit=20&cursor=opaque-value`.
- `limit`: 1 to 100, default 20.
- `cursor` is opaque; clients must not parse it.
- Default order is newest first where a list has a natural time order; each
  endpoint documents its order.
- `meta.nextCursor` is `null` when there are no more pages; `meta.hasMore`
  mirrors that.

## 6. Filtering and sorting

- Filters are explicit query parameters (`personId`, `from`, `to`, `channel`,
  `category`, `status`).
- Unknown query parameters are rejected with `VALIDATION_ERROR` to surface
  client bugs early.
- `sort` is accepted only where an endpoint documents it.
- Date ranges are inclusive of `from` and exclusive of `to` unless documented
  otherwise.

## 7. Authentication

- Protected routes require `Authorization: Bearer <accessToken>`.
- Access tokens are short-lived; refresh via `POST /auth/refresh`.
- Refresh tokens rotate on use; reuse of an old token revokes the session
  family (implemented in Phase 1).
- `POST /auth/logout` revokes the current refresh token.
- `GET /auth/me` returns the current user.
- Passwords are never returned and are only stored as hashes.

## 8. AI endpoints

- Rate limited per user; respond with `429` and `Retry-After`.
- Duplicate in-flight requests are guarded (return the existing result or
  `409`) to avoid duplicate model charges.
- The MVP is synchronous. If an operation can exceed the gateway timeout,
  introduce `202 Accepted` plus a documented status resource.
- Model output is validated before persistence. Invalid output returns
  `AI_OUTPUT_INVALID` and is never saved as a report.
- Provider failures return `AI_PROVIDER_ERROR` with a safe retry message.

## 9. Security and limits

- JSON body limit is defined in Phase 1; narratives may need a larger limit
  than ordinary requests.
- CORS uses an allowlist from `CORS_ORIGIN`.
- Authentication endpoints are rate limited by IP and account.
- No secrets, tokens, or full narratives in logs.

## 10. Versioning

- URL versioning: `/api/v1`.
- Breaking changes require `/api/v2`.
- Adding response fields is non-breaking; removing or renaming is breaking.

## 11. Health endpoints

Unauthenticated operational endpoints under the same `/api/v1` prefix:

| Method | Endpoint            | Purpose                                                                 |
| ------ | ------------------- | ----------------------------------------------------------------------- |
| `GET`  | `/health`           | Liveness: process is up. Returns `{ status: "ok", timestamp }`. Used as the Render health check. |
| `GET`  | `/health/ready`     | Readiness: additionally verifies database connectivity (`SELECT 1`). Returns `503 SERVICE_UNAVAILABLE` when the database cannot be reached. |

Neither endpoint returns secrets, configuration, or private data. See
`docs/DEPLOYMENT.md`.
