# Database Strategy

Status: implemented through Phase 7 for MySQL. The PostgreSQL migrations are
checked in but have not been run against a live PostgreSQL server yet (no local
PostgreSQL instance). MySQL for local development, PostgreSQL (Neon) for
production, both accessed through Prisma.

## 1. Environments

| Environment      | Engine               | Location                        |
| ---------------- | -------------------- | ------------------------------- |
| Local dev/test   | MySQL 8 or later     | Developer machine               |
| Production       | PostgreSQL (Neon)    | Render backend connects over TLS |

No raw SQL in application code unless it is isolated, parameterized, and
documented.

## 2. Why two engines

MySQL and PostgreSQL differ in data types, collation and case sensitivity, JSON
handling, UUID support, enum handling, timestamp precision, index limits, and
migration SQL. A migration that works on one engine is not valid for the other.
A successful local MySQL run does not prove production PostgreSQL compatibility.

## 3. Prisma layout

Keep one Prisma schema per provider, each with its own migration history:

```text
backend/prisma/
├── mysql/
│   ├── schema.prisma
│   └── migrations/
├── postgres/
│   ├── schema.prisma
│   └── migrations/
└── README.md
```

Rules:

- Never copy a migration from one directory to the other.
- The two schemas must stay model-equivalent; review both when changing either.
- The generated client is produced from the active provider's schema at
  install/build time into a single output path (e.g. `src/generated/prisma`).
- Local scripts default to MySQL. Render's build and release commands use the
  PostgreSQL schema.

## 4. Commands (from Phase 1 onward)

Local MySQL:

```bash
npx prisma migrate dev --schema prisma/mysql/schema.prisma
npx prisma generate --schema prisma/mysql/schema.prisma
npx prisma studio --schema prisma/mysql/schema.prisma
```

Production PostgreSQL:

```bash
npx prisma migrate deploy --schema prisma/postgres/schema.prisma
npx prisma generate --schema prisma/postgres/schema.prisma
```

CI/test:

- Start MySQL and PostgreSQL service containers.
- Run the same integration suite against both connection strings.
- Use `migrate deploy` in CI, not `db push`.

Local note: there is no PostgreSQL server on the development machine yet, so
the PostgreSQL migration was generated with `prisma migrate diff`. Run it
against a real PostgreSQL database in CI or in Phase 10 before trusting it.

## 5. Portability rules

- Store timestamps in UTC. Prisma `DateTime` maps to `DATETIME(3)` on MySQL and
  `TIMESTAMPTZ(3)` on PostgreSQL.
- Generate UUIDs in the application (`crypto.randomUUID()`) so ownership logic
  does not depend on database defaults.
- Normalize email addresses to lowercase in the application before insert. Do
  not rely on collation for uniqueness.
- Use JSON only for AI output and settings. Query-critical fields stay in
  normalized columns.
- Avoid database-specific defaults, functions, and generated columns in shared
  logic.
- Name indexes and constraints explicitly where Prisma allows, so drift is
  visible in diffs.
- Use `TEXT` for long content; add explicit lengths only where the domain needs
  them.
- Enums: choose either provider-specific Prisma enums or `String` plus typed
  application constants. Pick one in Phase 1 and document it. Do not mix.

## 6. Migration workflow

1. Change both schema files deliberately.
2. Generate the MySQL migration locally and inspect the SQL.
3. Generate the PostgreSQL migration against a PostgreSQL environment and
   inspect the SQL.
4. Apply both to clean test databases.
5. Run the integration suite against both engines.
6. Update documentation, then merge.
7. Production applies `migrate deploy` as a controlled release step. Never edit
   an applied production migration.

## 7. Local setup

The database must exist before Prisma can create tables. Prisma creates tables,
not databases.

```sql
CREATE DATABASE mindtrace_dev
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

Optional dedicated user:

```sql
CREATE USER 'mindtrace'@'localhost' IDENTIFIED BY 'change-me';
GRANT ALL PRIVILEGES ON mindtrace_dev.* TO 'mindtrace'@'localhost';
FLUSH PRIVILEGES;
```

Example connection string:

```text
mysql://mindtrace:change-me@localhost:3306/mindtrace_dev
```

## 8. Deletion and integrity

- Foreign keys are enforced by the database.
- Cascade behavior is documented per relation; deleting a user cascades to
  their private records.
- Pattern counts are derived. Recalculate them in a transaction when source
  observations change.
- Account deletion (`DELETE /account`) is a hard delete: foreign-key cascades
  remove profiles, interactions, questions, answers, observations, reports,
  patterns, and refresh tokens. `users.deleted_at` remains reserved for a
  future recoverable soft-delete workflow; login already rejects deleted users.

## 9. Backups and retention

Neon backup and point-in-time recovery settings are configured in Phase 10. The
backup retention window must be documented, and deleted-account data must not
outlive it.
