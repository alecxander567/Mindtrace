# Mindtrace

An AI-powered interpersonal behavior reflection and monitoring
application.

> Working project name. This application helps users document
> interactions, explore possible explanations for observed behavior, and
> identify recurring patterns over time. It does not diagnose people or
> claim to know their hidden intentions.

## Overview

Mindtrace is designed for people who want to better
understand interpersonal interactions and make more thoughtful decisions
about communication, trust, and personal boundaries.

Users can create private person profiles, record interactions, answer
AI-generated clarification questions, add detailed narratives, and
receive structured analyses. Over time, the app can summarize recorded
behavior patterns and show whether an observation appears isolated,
occasional, frequent, or recurring across contexts.

The application is an aid for reflection---not a substitute for
professional psychological advice or direct communication.

## Core Features

-   **Person Profiles** --- Create private profiles using aliases or
    labels.
-   **Interaction Journal** --- Record personal or online interactions,
    context, observations, and reflections.
-   **Self Reflection (v2)** --- In its own tab: record how your day
    felt (mood/energy chips plus what happened, how you felt, and a
    narrative), answer AI clarifying questions, and receive a report
    about your own experience. It is a reflection aid, not a diagnosis.
-   **Adaptive AI Questions** --- Receive relevant follow-up questions
    based on the initial account.
-   **Detailed Narratives** --- Describe the interaction freely after
    answering initial questions.
-   **Behavioral Analysis** --- Examine the other person's reported
    behavior toward you, with possible meanings, alternative
    explanations, supporting details, missing context, and practical
    advice.
-   **Behavior Monitoring** --- Track user-recorded observations over
    time.
-   **Frequency Classification** --- Distinguish isolated, occasional,
    frequent, and recurring-across-context observations.
-   **Interaction Timeline** --- Review interactions chronologically.
-   **Pattern Detection** --- Identify repeated observations and compare
    behavior across situations.
-   **Counterexamples** --- Preserve positive and neutral observations
    to reduce one-sided conclusions.
-   **Privacy Controls** --- Keep records private and support
    user-controlled deletion.

## Technology Stack

  Component              Technology
  ---------------------- ---------------------------------
  Mobile                 React Native + Expo Go
  Language               TypeScript
  Backend                Express.js + Node.js
  Database access        Prisma
  Local database         MySQL
  Production database    PostgreSQL (Neon)
  Backend hosting        Render
  Android distribution   APK build
  AI                     LLM API through backend adapter

## Architecture

The mobile app communicates with an Express REST API. The backend
handles authentication, user-owned data, interaction workflows, AI
orchestration, analysis reports, and pattern calculations.

The AI provider is accessed only from the backend. Database credentials
and AI secrets must never be included in the mobile application.

See [ARCHITECTURE.md](./ARCHITECTURE.md) for: - System architecture -
Module responsibilities - AI analysis pipeline - Database schema - REST
API design - Project structure - Development phases - Testing and
deployment strategy

Phase 0 foundation documents live in [docs/](./docs/README.md): product
scope, user flows, API conventions, database strategy, privacy and AI
safety requirements, and recorded technical decisions.

## Repository Structure

Suggested monorepo layout:

``` text
mindtrace/
├── mobile/
├── backend/
├── docs/
│   └── ARCHITECTURE.md
├── README.md
└── AGENTS.md
```

The exact structure may evolve, but keep mobile and backend
responsibilities separate.

## Prerequisites

Install the following before development:

-   Node.js LTS
-   npm
-   Git
-   MySQL Server for local development
-   Expo Go on an Android device, or an Android emulator
-   A code editor such as Visual Studio Code

For production, provision a Neon PostgreSQL database and a Render
backend service.

## Local Development Setup

### 1. Clone the repository

``` bash
git clone <repository-url>
cd mindtrace
```

### 2. Set up the backend

``` bash
cd backend
npm install
```

Create a local `.env` file using `.env.example` as a template.

Example configuration:

``` env
NODE_ENV=development
PORT=5000
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/mindtrace_dev"
JWT_SECRET="replace-with-a-long-random-secret"
AI_PROVIDER="your-provider"
AI_API_KEY="your-local-secret"
AI_MODEL="your-selected-model"
CORS_ORIGIN="*"
```

Create the local MySQL database first (Prisma creates tables, not the
database itself):

``` sql
CREATE DATABASE mindtrace_dev
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

Then configure the Prisma schema and MySQL-specific migration workflow.

Useful backend commands (run from `backend/`):

``` bash
npm run db:migrate:mysql    # create/apply local MySQL migrations
npm run db:generate:mysql   # regenerate the Prisma client
npm run dev                # start the API with tsx watch
npm run lint
npm run typecheck
npm test                   # needs .env.test (copy .env.test.example)
```

Do not apply PostgreSQL migrations to MySQL or vice versa.

Start the backend:

``` bash
npm run dev
```

### 3. Set up the mobile app

``` bash
cd ../mobile
npm install
```

Create the appropriate public mobile environment configuration for the
local backend API URL (see `mobile/.env.example`).

Start Expo:

``` bash
npx expo start
```

Run `npm run typecheck` in `mobile/` to check the app types.

Open the project using Expo Go or a compatible emulator.

**Device note:** When using a physical Android device, `localhost`
refers to the phone itself, not the computer running Express. Use the
computer's reachable local network IP address and ensure both devices
can communicate. Do not expose the local development server to an
untrusted network.

## Database Environments

  Environment         Database
  ------------------- -----------------
  Local development   MySQL
  Production          Neon PostgreSQL

MySQL and PostgreSQL have different SQL dialects and migration
histories. Keep provider-specific migrations separate, use a compatible
application data model where practical, and test all database changes
against both engines.

Do not assume that a successful local MySQL test guarantees production
PostgreSQL compatibility.

## Deployment

The production runbook lives in
[`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md), including step-by-step manual
instructions for the Render free tier and for building the APK locally
without an Expo/EAS account. In short:

### Backend --- Render (manual, free tier)

1. Push the repository to GitHub.
2. Render Dashboard → **New → Web Service** → this repo, branch `main`,
   region Singapore, root directory `backend`, instance type **Free**.
3. Build command:
   `npm ci --include=dev && npm run build:postgres && npm run db:migrate:postgres`;
   start command `npm start`; health check path `/api/v1/health`.
4. Add environment variables before deploying: Neon pooled `DATABASE_URL`,
   fresh `JWT_ACCESS_SECRET`/`JWT_REFRESH_SECRET`, explicit `CORS_ORIGIN`
   (production rejects `*`), `AI_PROVIDER=google`, `AI_API_KEY`, `AI_MODEL`.
   Do not set `PORT`.
5. Verify `/api/v1/health` and `/api/v1/health/ready`, then run one
   disposable-account smoke test and delete that account. The free service
   spins down when idle; the app shows a "Waking up the server…" overlay and
   pings `/health` before the next request after long inactivity.

(The root `render.yaml` Blueprint mirrors the same settings if you prefer
Blueprint creation.)

### Database --- Neon

1. Use the Neon pooled PostgreSQL connection string as Render's
   `DATABASE_URL`.
2. Apply PostgreSQL-specific migrations only (`npm run db:migrate:postgres`
   from `backend/`); never apply the MySQL history to Neon.
3. Confirm `npm run db:status:postgres` is clean and configure Neon backup /
   point-in-time recovery retention in the console.

### Mobile --- Android APK (local build, no EAS login)

```powershell
cd mobile
npm install
$env:EXPO_PUBLIC_API_BASE_URL = "https://<assigned-host>.onrender.com/api/v1"
npx expo prebuild --platform android
cd android
.\gradlew.bat assembleRelease
adb install -r app\build\outputs\apk\release\app-release.apk
```

See [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) Section 4 for prerequisites,
signing notes, and the Windows short-path workaround.

## Responsible Use

This application analyzes user-reported interactions. It cannot
establish another person's actual motives, diagnose a mental health
condition, or prove that someone is dishonest or manipulative.

Reports should: - Separate observations from interpretations. - Include
alternative explanations. - Explain uncertainty and missing context. -
Link pattern summaries to recorded interactions. - Include
counterexamples. - Avoid definitive judgments about a person's identity
or mental health.

Users should record only information they have a legitimate reason to
retain. Avoid unnecessary identifying details about other people.
Records are private and should be deletable by the account owner.

## Development Roadmap

1.  Product and technical foundation
2.  Backend foundation and authentication
3.  Mobile foundation
4.  Person profiles
5.  Interaction journal
6.  Adaptive AI questions
7.  Detailed narrative and single-interaction analysis
8.  Behavior observations and pattern monitoring
9.  Timeline and historical analysis
10. Privacy, security, testing, deployment, and APK

Follow the detailed phase acceptance criteria in
[ARCHITECTURE.md](./ARCHITECTURE.md).

## Development Guidelines

Read [AGENTS.md](./AGENTS.md) before making changes. Work one feature at
a time, preserve separation of concerns, validate all API inputs, and
add tests for business logic and data ownership.

## License

License: To be decided.
