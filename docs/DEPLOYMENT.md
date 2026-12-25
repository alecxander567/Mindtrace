# Deployment Runbook (Phase 10)

Status: Phase 10 preparation is implemented in the repository. The Neon
PostgreSQL database is provisioned and migrated, and the backend has been
verified against PostgreSQL. Deploying the Render free-tier service and
building the Android APK locally are manual steps done by the project owner
(see below); no Render or Expo account automation is used.

## 1. Current state

Completed and verified locally:

- Neon PostgreSQL is reachable from `backend/.env`.
- The PostgreSQL migrations have been applied to the Neon `neondb` database:
  - `20261222110500_init`
  - `20261223001831_analysis_and_behavior_monitoring`
  - `20261225103352_self_reflections` (Version 2 self-reflection journal)
- `npm run db:status:postgres` reports that the Neon schema is up to date.
- The full backend suite (20 files, 118 tests) passes against MySQL and
  against PostgreSQL (disposable Neon test database, dropped afterwards).
- `npm run build:postgres` succeeds with the PostgreSQL Prisma client.
- A production-mode local server was smoke-tested against Neon with the mock
  AI provider: health, readiness, register/me, person creation, interaction
  creation, analysis/report, timeline, patterns, and disposable account
  deletion all succeeded.
- The mobile app ships a server warm-up flow: when the last successful server
  contact is stale (app cold start, returning to the app after a while, or
  acting after the app sat idle), a "Waking up the server…" overlay is shown
  and the app pings `GET /api/v1/health` until the free-tier server responds,
  then the real request runs. See `mobile/src/api/client.ts`
  (`ensureServerAwake`) and `mobile/src/features/warmup/`.

Pending manual steps:

- Create the Render free web service (Section 3).
- Build the Android APK locally without EAS (Section 4).

## 2. Neon PostgreSQL

Production database: Neon PostgreSQL in `ap-southeast-1`.

Rules:

- Use the **pooled** Neon connection string as Render's `DATABASE_URL`.
- Never run the MySQL schema or migrations against Neon.
- Never edit an applied migration. Ship a new forward migration instead.
- Before relying on recovery, configure backup / point-in-time recovery in the
  Neon console for the project plan and record the retention window there and
  in `docs/DATABASE_STRATEGY.md`. Deleted-account data can remain in backups
  until that window expires.

Useful commands from `backend/`:

```bash
npm run db:status:postgres   # show applied PostgreSQL migrations
npm run db:migrate:postgres  # idempotent production migration deploy
npm run build:postgres       # generate PostgreSQL client + compile TypeScript
```

PostgreSQL parity tests require a separate database whose name contains
`_test`. Point `backend/.env.test` at it, then run `npm run test:postgres`.
For local MySQL tests use `npm run test:mysql` with a MySQL `*_test` URL.
The test harness refuses to run against non-test databases.

## 3. Render backend (manual, free tier)

Create the service by hand in the Render Dashboard (the `render.yaml` Blueprint
in the repo root mirrors these settings, but manual creation needs no
Blueprint):

1. Push this repository to GitHub (`main`).
2. Render Dashboard → **New → Web Service** → connect the GitHub repo →
   branch `main`.
3. Fill in the service settings:

   | Setting        | Value |
   | -------------- | ----- |
   | Name           | `mindtrace-api` (if taken, Render assigns a suffix; note the final URL) |
   | Region         | Singapore (near Neon `ap-southeast-1`) |
   | Root Directory | `backend` |
   | Runtime        | Node |
   | Instance Type  | **Free** (spins down after ~15 min idle; first request after idle can take ~30–60s — the app's warm-up overlay covers this) |
   | Build Command  | `npm ci --include=dev && npm run build:postgres && npm run db:migrate:postgres` |
   | Start Command  | `npm start` |

   The build command installs dependencies (including devDependencies for
   TypeScript and the Prisma CLI), generates the PostgreSQL Prisma client,
   compiles, then applies migrations. Free plans have no pre-deploy command,
   so migrations intentionally run as the last build step; `prisma migrate
   deploy` is idempotent.

4. Environment variables — set these **before** the first deploy (Render
   Dashboard → the service → **Environment**):

   | Variable | Value |
   | -------- | ----- |
   | `NODE_ENV` | `production` |
   | `DATABASE_URL` | Neon **pooled** PostgreSQL connection string from the Neon dashboard. Paste only into Render; never commit it. |
   | `JWT_ACCESS_SECRET` | Fresh random secret (generate below; do not reuse local `.env` values) |
   | `JWT_REFRESH_SECRET` | Fresh random secret, different from the access secret |
   | `JWT_ACCESS_TTL` | `15m` |
   | `JWT_REFRESH_TTL` | `30d` |
   | `CORS_ORIGIN` | Explicit origin, e.g. `https://mindtrace-api.onrender.com` (adjust to the assigned host; production startup rejects `*`). The native APK does not need CORS, but browser/Expo Web clients do. |
   | `AI_PROVIDER` | `google` |
   | `AI_API_KEY` | Google AI Studio API key (server-only) |
   | `AI_MODEL` | `gemini-3.5-flash-lite` |

   Do **not** set `PORT` — Render injects it.

   Generate the two JWT secrets locally (run twice, store only in Render):

   ```powershell
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```

5. Health check: during creation use **Advanced** settings, or afterwards
   **Settings → Health Check Path**, and set `/api/v1/health`.
6. Click **Create Web Service** and watch the deploy logs. The build applies
   the (already applied, so no-op) migrations and the service goes live at
   `https://<assigned-host>.onrender.com`. Free services also take a while to
   wake on the first request.
7. If Render assigned a suffixed host name, update `CORS_ORIGIN` to that exact
   host and use **Manual Deploy → Deploy latest commit**.
8. Verify:

   ```bash
   curl https://<assigned-host>.onrender.com/api/v1/health
   curl https://<assigned-host>.onrender.com/api/v1/health/ready
   ```

9. Run one disposable-account smoke test: register a temporary user, create a
   person and interaction, optionally run one analysis, confirm
   report/timeline/patterns, then delete the temporary account via
   `DELETE /api/v1/account`. Do not use a real person's private narrative for
   a smoke test. Check Render logs afterwards: authorization headers are
   redacted and narratives/secrets must never appear.

Production startup validation rejects placeholder JWT secrets, a wildcard
CORS origin, a non-PostgreSQL `DATABASE_URL`, and a non-mock AI provider
without `AI_API_KEY`/`AI_MODEL`.

### Rollback

- **Application:** Render Dashboard → service → **Deploys** → roll back to the
  previous successful deploy. Note: rolling back code does not undo database
  migrations.
- **Database:** applied migrations are never edited or rewound by hand; ship a
  forward-fix migration. For a destructive incident use a Neon branch or
  point-in-time restore per the configured retention, then verify with
  `npm run db:status:postgres` before repointing `DATABASE_URL`.

## 4. Android APK (local build, no EAS account)

The APK is built entirely on your machine with the Expo prebuild + Gradle —
no Expo/EAS login is required. (`mobile/eas.json` remains in the repo as an
optional alternative if you ever want EAS-hosted builds.)

Prerequisites: Node.js LTS, JDK 17+ (`java -version`), and the Android SDK
with platform/build-tools installed (via Android Studio's SDK Manager).
Verify `ANDROID_HOME` points at your SDK (`%LOCALAPPDATA%\Android\Sdk` by
default) and `adb devices` works.

From the repository root in PowerShell:

```powershell
cd mobile
npm install
$env:EXPO_PUBLIC_API_BASE_URL = "https://<assigned-host>.onrender.com/api/v1"
npx expo prebuild --platform android
cd android
.\gradlew.bat assembleRelease
```

Notes:

- `EXPO_PUBLIC_API_BASE_URL` is baked into the JS bundle at build time. To
  point the APK at a different host, set the variable again and rebuild.
  Never put `DATABASE_URL`, JWT secrets, or the AI key in the mobile app.
- Output APK:
  `mobile/android/app/build/outputs/apk/release/app-release.apk`
- The generated `mobile/android/` directory is gitignored (CNG workflow).
  Re-run `npx expo prebuild --platform android` after changing native
  plugins or `app.json` native-facing fields.
- `npm run android` now runs `expo run:android` for device/emulator runs.
- The Expo template signs the release APK with the debug keystore, which is
  installable and fine for personal/testing distribution. For a durable
  signing identity across reinstalls/updates, generate your own keystore
  with `keytool` (from the JDK), keep it outside the repo, and point
  `android/app/build.gradle`'s release `signingConfig` at it via a local
  `keystore.properties` (also gitignored). Never commit keystores or passwords.
- Windows path-length workaround: if Gradle fails in CMake/Ninja with a
  `mkdir(...): No such file or directory` error mentioning long
  `node_modules\...\codegen\...` paths, copy/sync `mobile/` to a short path
  (e.g. `C:\a\mt\mobile` via `robocopy C:\Mindtrace\mobile C:\a\mt\mobile /E`)
  and run the Gradle build from there.

Install and test on a real Android device (USB debugging enabled):

```powershell
adb install -r mobile\android\app\build\outputs\apk\release\app-release.apk
```

Then verify registration/login, person and interaction creation,
questions/analysis, reports, patterns, export, and account deletion against
the Render backend — including letting the server sleep and confirming the
"Waking up the server…" overlay appears on the next action.

## 5. Release checklist

- [ ] Neon migrations applied (`db:status:postgres` is clean).
- [ ] Render free service created manually from Section 3 and healthy.
- [ ] `/api/v1/health` and `/api/v1/health/ready` return `200`.
- [ ] Disposable Render smoke account created and deleted.
- [ ] Render logs reviewed for secret/narrative leakage.
- [ ] Local APK built from Section 4 (no EAS login) and installed on a device.
- [ ] Sleep/wake behaviour tested: idle past the free-tier spin-down, next
      action shows the warm-up overlay and completes.
- [ ] Rollback path identified (previous Render deploy + forward-fix rule).
