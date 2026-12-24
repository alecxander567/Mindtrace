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
- Both histories are present. The PostgreSQL history was applied to Neon and
  parity-tested in Phase 10; see `../docs/DEPLOYMENT.md`. For the full
  workflow see `../docs/DATABASE_STRATEGY.md`.
