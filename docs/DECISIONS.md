# Technical Decisions

Confirmed through Phase 10 unless marked open.

## Confirmed

| #  | Decision                                                       | Rationale                                                                                   |
| -- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| 1  | Single monorepo: `backend/`, `mobile/`, `docs/`                 | One history and shared documentation; mobile and backend remain separate packages.          |
| 2  | npm as the package manager                                     | Matches the README and Node LTS. No workspace tooling, to avoid Expo hoisting issues.        |
| 3  | ESLint for linting; no Prettier                                 | User preference. Formatting follows `.editorconfig` and review.                             |
| 4  | Vitest for backend tests; mobile uses TypeScript checks for now | Fast TypeScript-native backend tests. jest-expo is not configured yet, so mobile changes are verified with `tsc --noEmit`. |
| 5  | JWT access token plus rotating refresh token                    | Stateless access, revocable refresh sessions.                                                |
| 6  | AI adapter-first; vendor decided later                          | Keeps the provider replaceable and lets tests use a mock provider.                           |
| 7  | Local MySQL `mindtrace_dev`; Neon PostgreSQL in production       | Per the architecture.                                                                       |
| 8  | Separate Prisma schema and migration history per provider       | Prevents applying incompatible migration SQL across engines.                                 |
| 9  | Cursor pagination for list endpoints                            | Stable results while records are inserted.                                                   |
| 10 | UUID identifiers (`@default(uuid())`)                           | Prisma generates them client-side, so they are portable across providers.                   |
| 11 | Backend is ESM (`"type": "module"`, TS `NodeNext`)              | Modern module semantics; Vitest and tsx handle it natively. Verified in Phase 1.            |
| 12 | Brand color scheme: Lavender Lilt (`#E5BBFD` anchor)            | Documented in `docs/DESIGN_SYSTEM.md`; implemented in `mobile/src/theme`.                    |
| 13 | Prisma pinned to the 6.19.x line                                | Prisma 7+ requires driver adapters and dual-provider runtime branching. Revisit later.       |
| 14 | Runtime validation with Zod                                     | Backend request schemas and mobile API response parsing.                                     |
| 15 | Password hashing with Argon2id (`@node-rs/argon2`)              | Prebuilt native bindings, no compiler toolchain needed.                                      |
| 16 | Refresh tokens are opaque, stored as HMAC-SHA256 digests         | A database leak does not expose usable sessions; `JWT_REFRESH_SECRET` is the pepper.         |
| 17 | Refresh rotation with family reuse detection                    | Reusing a rotated token revokes the whole session family.                                    |
| 18 | Access TTL 15m, refresh TTL 30d                                  | Defaults in `.env.example`; configurable per environment.                                    |
| 19 | JSON body limit 1 MB                                            | Revisit when interaction narratives are implemented (Phase 4).                              |
| 20 | Backend integration tests use MySQL `mindtrace_test`            | Vitest global setup applies migrations; tests refuse non-`*_test` databases.                 |
| 21 | Mobile stack: Expo SDK 58, React Navigation 7, expo-secure-store | Scaffolded with the Expo TypeScript template; tokens live in secure storage, not AsyncStorage. |
| 22 | AI provider: Google Gemini API (`generativelanguage.googleapis.com`); OpenRouter adapter kept | User switched to Google AI Studio. Keys live only in the backend environment; the adapter stays replaceable. |
| 23 | Question prompt version `questions-v1`                         | Prompts are versioned; the AI output is validated before persistence.                      |
| 24 | AI endpoints are rate limited separately                       | Expensive model calls get a stricter limit than authentication.                           |
| 25 | Analysis prompt is versioned (`analysis-v4` now)                | Report rows store the prompt version, provider, and model so old reports stay explainable.  |
| 26 | Reports are versioned and never overwritten                    | A reanalysis inserts version N+1 in one transaction and retires the previous current row.   |
| 27 | Staleness is computed, not stored                               | `isStale` compares the latest interaction/answer change with `generatedAt`, so the current report stays retrievable while flagged as potentially outdated. |
| 28 | Observation source states: `user_entered`, `ai_extracted`, `user_confirmed` | AI extractions stay visibly unreviewed until the user confirms or corrects them; reanalysis only replaces `ai_extracted` rows. |
| 29 | Pattern counts are deterministic application calculations       | Frequency labels: isolated (1), occasional (2-3), frequent (>=4), recurring across contexts (>=3 in 2+ channels). Thresholds are documented and shown next to raw counts. |
| 30 | Analysis reports are about the other person's behavior toward the user | The summary and observations must not evaluate the user; the user's feelings are context only. Practical advice is allowed. Framing added in `analysis-v2`, readings in `analysis-v3`, grounding in `analysis-v4`. |
| 31 | `possible_readings` graph encodes evidence strength, not probability | Bars show weak/moderate/strong evidence for hypotheses about possible emotion, intent, or motive. Each reading must cite specific evidence for (and optionally against). The UI states they are not a measurement of the person's mind. Recorded observations are passed into the prompt as evidence. |
| 32 | Report facts are computed by the backend, not the model          | Counts of questions answered, observations, reviewed observations, and narrative presence are derived from records and returned beside the report so fact and inference are visibly separate. |
| 33 | Every action runs behind a blocking loading modal, then an alert | `runWithFeedback` in the alert provider guarantees a spinner before a success/error outcome; buttons no longer carry their own loading state. |
| 34 | Behavior evaluation is AI-first                                | The interaction detail no longer asks the user to pre-evaluate observations before analysis, and the mobile observation-review screen was removed so users do not pick categories or polarity. The AI extracts and classifies behavior during analysis; results appear in the report graph and person-card summary. |
| 35 | Timeline is per person, chronological, filtered, and paginated | `GET /people/:personId/timeline` supports date range, channel, status, and behavior category filters and returns linked observations plus current report metadata. |
| 36 | Pattern trend is derived from occurrence spacing                 | The backend compares gaps between occurrences in the earlier and later halves of the recorded period (increasing / decreasing / unchanged / insufficient data). It is descriptive and never AI-generated. |
| 37 | Reports expose an evidence array                                | Each report response lists the persisted observation records (IDs, category, polarity, source) it was built from, so conclusions stay traceable to source records. |
| 38 | Account deletion is a hard delete with cascade                  | `DELETE /account` removes the user and every private record and session. Authentication now also checks that the account still exists, so an unexpired access token cannot be used after deletion. Export excludes password hashes and refresh tokens. |
| 39 | Separate liveness and readiness endpoints                       | `GET /api/v1/health` is a dependency-free liveness check used by Render; `GET /api/v1/health/ready` additionally verifies database connectivity with `SELECT 1` and returns `503 SERVICE_UNAVAILABLE` on failure. |
| 40 | Production startup validation is strict                          | In production the backend requires a PostgreSQL `DATABASE_URL`, an explicit non-`*` `CORS_ORIGIN`, distinct non-placeholder JWT secrets, a known AI provider, and `AI_API_KEY`/`AI_MODEL` for non-mock providers. Express trusts one proxy hop in production so rate limits key on the client IP behind Render. |
| 41 | Render Blueprint is the deployment source of truth               | `render.yaml` defines the free Singapore web service, PostgreSQL client generation, build-time `prisma migrate deploy` (free plans have no pre-deploy command), `/api/v1/health`, generated JWT secrets, and prompted secret values. |
| 42 | APK is built locally with Expo prebuild + Gradle                 | No Expo/EAS account is required: `npx expo prebuild --platform android` generates the gitignored `mobile/android/`, then `gradlew assembleRelease` produces the installable APK. `mobile/eas.json` remains only as an optional EAS-hosted alternative. |
| 43 | Backend tests can run against either engine on demand            | `npm run test:mysql` / `npm run test:postgres` generate the matching Prisma client; the harness selects the schema from the `*_test` URL scheme. Test/hook timeouts are 30s because remote PostgreSQL latency can exceed the 5s default. |
| 44 | Sleeping free-tier servers are woken from the app before requests | If the last successful server contact is ≥10 minutes old (cold start, foreground return, or acting after foreground idle), the API client shows the "Waking up the server…" overlay and pings `GET /api/v1/health` (30s attempts, 120s budget) before running the real request. Any HTTP response refreshes the contact timestamp. |
| 45 | Report facts count AI-reviewed observations                      | There is no user review step in the AI-first flow, so `reviewedObservationCount` equals the total observation count and the app labels it simply "Reviewed". The `sourceType` lifecycle is unchanged underneath: reanalysis still replaces `ai_extracted` rows until a user confirms/corrects via the API. |
| 46 | Inputs auto-scroll above the keyboard only while typing           | `Screen` tracks keyboard height and adds matching bottom padding, always opens scrolled to the top on navigation, and adjusts scroll only from `TextField` while the user is typing in the focused box (never on mount, focus alone, or keyboard show). |
| 47 | Archived people live in their own tab; restore is a status flip    | The footer has an Archived tab listing `?status=archived` profiles with Restore (`PATCH /people/:id/restore` → `active`, records intact) and permanent Delete (cascade). Permanent delete is intentionally only offered there, not from the active profile screen. The People tab always requests `?status=active`. |

## Open

| Item                                  | Decide by | Notes                                                               |
| ------------------------------------- | --------- | ------------------------------------------------------------------- |
| AI model ID                           | Phase 5   | Vendor is Google; currently `gemini-3.5-flash-lite`. Stay within free-tier quotas. |
| Email verification and password reset | Phase 2-3 | Not yet in the MVP scope table.                                      |
| Dark mode                             | Later     | Re-check contrast if added.                                         |
| PostgreSQL integration testing        | Phase 9/10| Resolved in Phase 10: migrations applied to Neon and the full suite passed against a disposable Neon PostgreSQL test database. |
| Render service creation               | Phase 10  | Settings are documented in `docs/DEPLOYMENT.md` Section 3; owner creates the free web service manually in the Render Dashboard. |
| Local APK build + device test         | Phase 10  | No-login local build documented in `docs/DEPLOYMENT.md` Section 4; owner builds with prebuild/Gradle and installs on a real Android device. |

## Known dependency advisories

- **Backend:** `npm audit` reports high-severity issues in Prisma CLI transitive dependencies (`deepmerge-ts`, `effect`). The only offered fix is a breaking Prisma major-version change.
- **Mobile:** `npm audit` reports issues in Expo CLI/build tooling (`minimatch`, `plist`). The only offered fix downgrades Expo 58 to Expo 52, which we reject.
- Both sets are development/build tooling rather than application code. Re-check every phase and revisit when upstream releases patched versions.
