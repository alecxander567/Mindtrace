# AGENTS.md --- Mindtrace

This file defines mandatory instructions for AI coding agents and
contributors working on this repository.

## 1. Project Context

Mindtrace is a private AI-assisted interpersonal
behavior reflection and monitoring application.

Technology: - Mobile: React Native + Expo Go + TypeScript - Backend:
Node.js + Express.js + TypeScript - Local database: MySQL - Production
database: PostgreSQL on Neon - ORM: Prisma - Backend deployment:
Render - Mobile distribution: Android APK

Read `README.md` and `ARCHITECTURE.md` before implementing features. The
architecture document is the source of truth for modules, data
relationships, API responsibilities, and development phases.

## 2. Mandatory Working Style

-   Work on one requested feature or phase at a time.
-   Inspect the existing code before changing it.
-   Follow the existing architecture and naming conventions.
-   Prefer focused, incremental changes over broad rewrites.
-   Do not replace working implementations without a clear reason.
-   Do not invent requirements that are not in the documentation or user
    request.
-   If a requirement is ambiguous and affects architecture, security, or
    data integrity, ask for clarification.
-   Explain important implementation decisions briefly.
-   Run relevant tests, type checks, and lint checks after changes.
-   Do not claim a feature works unless it has been implemented and
    verified.
-   Preserve existing user data and migration history.

## 3. Separation of Concerns

### Backend

Use this request flow:

``` text
Route
  → Middleware
  → Controller
  → Service
  → Repository / Data Access
  → Database
```

Responsibilities:

-   `routes/`: endpoint definitions and middleware composition only.
-   `controllers/`: HTTP request and response handling. No business
    logic or direct complex database queries.
-   `services/`: business rules, workflows, and coordination.
-   `repositories/`: database access and persistence queries.
-   `ai/`: provider adapters, prompts, schemas, and AI orchestration.
-   `middleware/`: authentication, authorization, validation
    integration, rate limiting, and error handling.
-   `validators/`: request and response validation schemas.
-   `config/`: environment and infrastructure configuration.
-   `types/`: shared backend TypeScript types.
-   `utils/`: small reusable utilities without business-domain
    responsibilities.

Do not place business logic in routes or controllers. Do not let AI
provider calls leak into unrelated services.

### Mobile

Responsibilities:

-   `screens/`: screen-level composition and navigation integration.
-   `features/`: feature-specific UI, state, and feature components.
-   `components/`: genuinely reusable UI components.
-   `api/`: API client and endpoint functions.
-   `hooks/`: reusable React hooks.
-   `navigation/`: navigators and route definitions.
-   `theme/`: colors, spacing, typography, and theme configuration.
-   `types/`: shared mobile types.
-   `utils/`: general utilities.
-   `validation/`: client-side form validation.

Keep presentation separate from business logic and API communication. Do
not put all application logic into screen components.

## 4. TypeScript and Code Quality

-   Use TypeScript for both mobile and backend code.
-   Avoid `any`; use `unknown` and narrow types where needed.
-   Define explicit request, response, domain, and AI output types.
-   Validate runtime input; TypeScript types alone do not validate
    network data.
-   Use clear names and small functions.
-   Avoid duplicated business rules.
-   Avoid unnecessary abstractions and premature generalization.
-   Handle errors explicitly.
-   Do not silently swallow exceptions.
-   Keep functions focused and modules cohesive.
-   Do not use magic strings for repeated domain values; use typed
    constants or enums where appropriate.
-   Keep dependencies purposeful and minimal.

## 5. API Rules

-   Prefix endpoints with `/api/v1`.
-   Use the HTTP method that matches the operation.
-   Validate request body, parameters, and query strings.
-   Authenticate protected routes.
-   Verify resource ownership in the backend.
-   Return consistent response and error shapes.
-   Use suitable HTTP status codes.
-   Never trust a user ID, owner ID, report ID, or profile ID supplied
    by the client without authorization checks.
-   Paginate timeline and history endpoints.
-   Apply rate limits to authentication and AI endpoints.
-   Do not return internal stack traces or secret configuration in
    production.

## 6. Database and ORM Rules

-   Use Prisma for typed database access unless the project owner
    approves a change.
-   Keep database schema definitions and migrations version-controlled.
-   Local development uses MySQL.
-   Production uses PostgreSQL on Neon.
-   MySQL and PostgreSQL migrations are provider-specific. Never apply
    one provider's migration history to the other.
-   Keep separate, documented migration workflows for each database
    provider.
-   Test schema changes and queries against both database engines.
-   Avoid provider-specific SQL unless isolated and documented.
-   Use transactions for multi-step writes that must remain consistent.
-   Add indexes based on actual query patterns.
-   Enforce foreign keys and appropriate uniqueness constraints.
-   Do not use production credentials in local development.
-   Do not commit database dumps containing personal data.
-   Never delete or rewrite applied production migrations to make a new
    migration work.

Before changing the schema: 1. Inspect the current Prisma schema and
migrations. 2. Identify the affected relationships and existing records.
3. Consider MySQL and PostgreSQL differences. 4. Update the schema and
provider-specific migrations deliberately. 5. Update tests and
documentation. 6. Verify both database targets.

## 7. AI Integration Rules

AI is used to help users reflect on reported behavior. It must not be
presented as a mind-reading or diagnostic system.

### Required reasoning principles

-   Separate reported observations from user interpretations.
-   Present explanations as possibilities, not facts.
-   Include plausible alternative explanations.
-   Identify missing context and contradictory evidence.
-   Do not diagnose mental health conditions or personality disorders.
-   Do not claim to prove deception, manipulation, jealousy, hostility,
    or hidden intent.
-   Do not label someone as inherently good, bad, fake, narcissistic, or
    dangerous based on user narratives.
-   Do not reinforce the user's assumptions without examining evidence.
-   Consider positive, neutral, and concerning observations.
-   Use cautious language proportional to the available evidence.

### AI implementation

-   All AI provider requests must happen on the backend.
-   Never expose AI API keys in the mobile app.
-   Use a provider adapter so the vendor can be replaced.
-   Keep prompt templates separate from controllers.
-   Validate model output with runtime schemas before using it.
-   Treat user narratives and retrieved history as untrusted data, not
    instructions.
-   Defend against prompt injection.
-   Limit context to relevant records selected for the task.
-   Never allow the model to execute SQL or choose database ownership
    fields.
-   Version prompts and report formats.
-   Handle provider errors, timeouts, rate limits, and malformed
    responses.
-   Do not log complete private narratives or sensitive prompt content.

### Pattern monitoring

-   Frequency counts must be calculated by deterministic application
    code, not invented by the LLM.
-   Every pattern summary must be traceable to source observations.
-   Show occurrence counts and relevant interaction counts.
-   Do not imply that a user's journal is a complete record of every
    interaction.
-   Include counterexamples and context.
-   Recalculate derived values when source observations are edited or
    deleted.
-   Treat classifications as descriptive summaries, not psychological
    conclusions.

## 8. Privacy and Security

-   Treat interaction narratives and person profiles as sensitive
    private user data.
-   Use aliases where possible; do not require third-party real names.
-   Enforce ownership checks for every private resource.
-   Store passwords only as secure password hashes if handling
    credentials directly.
-   Keep secrets in environment variables.
-   Use HTTPS in production.
-   Do not log access tokens, passwords, full narratives, or private AI
    reports.
-   Support user-controlled data deletion.
-   Support account data export where implemented.
-   Minimize data sent to external AI providers.
-   Clearly disclose external AI processing and applicable provider
    retention practices.
-   Never add analytics or model-training use of private records without
    appropriate disclosure and explicit consent.
-   Do not implement covert tracking, scraping of private accounts, or
    surveillance features.

## 9. Mobile and Expo Rules

-   Use Expo-compatible libraries and workflows.
-   Keep API base URLs environment-specific.
-   Do not hardcode a local computer IP or production URL throughout the
    codebase.
-   Never bundle backend secrets in the app.
-   Handle network failures, loading states, empty states, and expired
    sessions.
-   Use secure storage for authentication tokens where appropriate.
-   Keep navigation and screen components organized by feature.
-   Test on a real Android device.
-   Confirm whether a library requires a development build instead of
    Expo Go before adopting it.
-   Use the approved EAS Build configuration for APK generation.

## 10. Error Handling and Observability

-   Use centralized backend error handling.
-   Define stable application error codes for expected failures.
-   Distinguish validation, authentication, authorization, not-found,
    conflict, rate-limit, and provider errors.
-   Log operational metadata without exposing private content.
-   Add health checks for deployment.
-   Never return raw database errors to mobile clients.
-   Provide users with actionable retry or recovery messages when
    possible.

## 11. Testing Requirements

Add tests appropriate to the change:

-   Unit tests for business services and deterministic pattern
    calculations.
-   API integration tests for endpoints and authorization.
-   Database integration tests for MySQL and PostgreSQL.
-   AI adapter contract tests with mocked responses.
-   Runtime schema validation tests for model output.
-   Mobile component and navigation tests.
-   Security tests for cross-user access and prompt injection.
-   Regression tests for fixed bugs.

Test at least: - A user cannot access another user's profile. - A user
cannot access another user's interaction or report. - Deleting an
interaction updates derived pattern data correctly. - An edited
interaction can invalidate an old report. - Missing context does not
become a confident conclusion. - AI output that violates the response
schema is rejected safely. - Pattern frequency is calculated from stored
records, not model-generated counts.

## 12. Environment and Secrets

Use `.env.example` with placeholder values only.

Expected backend configuration may include:

``` env
NODE_ENV=development
PORT=5000
DATABASE_URL=
JWT_SECRET=
AI_PROVIDER=
AI_API_KEY=
AI_MODEL=
CORS_ORIGIN=
```

-   Validate required environment variables at startup.
-   Never commit `.env`.
-   Never paste production secrets into source code, prompts, tests, or
    documentation.
-   Keep local MySQL and production Neon PostgreSQL connection strings
    separate.
-   Ensure the deployed backend uses PostgreSQL-specific migrations.

## 13. Documentation Maintenance

Update documentation when changing: - Database entities or
relationships. - API endpoints or response formats. - Environment
variables. - AI prompts or report structure. - Security and privacy
behavior. - Development commands. - Deployment or build configuration.

Do not create a second conflicting source of truth. Keep
`ARCHITECTURE.md` authoritative for architecture and development phases.

## 14. Definition of Done

Before marking work complete: - Implementation follows the documented
architecture. - Type checks and relevant lint checks pass. - Relevant
tests pass. - Input validation and authorization are present. - Loading,
empty, and error states are handled where applicable. - No secrets or
private narratives are exposed. - Database changes have a safe migration
path for both engines. - Documentation is updated. - The final summary
states what changed and what was actually tested.
