# Prisma

This directory holds one schema and migration history per database provider.

```text
prisma/
├── mysql/          # local development
│   ├── schema.prisma
│   └── migrations/
├── postgres/       # production (Neon)
│   ├── schema.prisma
│   └── migrations/
└── README.md
```

Rules:

- Never copy migrations between the two histories.
- Keep both schemas model-equivalent.
- Local development uses MySQL; Render production uses PostgreSQL.

See `docs/DATABASE_STRATEGY.md` for the full workflow.

The schemas are added in Phase 1.
