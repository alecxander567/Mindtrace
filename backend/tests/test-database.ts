export type TestDatabaseProvider = "mysql" | "postgres";

export function getTestDatabaseProvider(databaseUrl: string): TestDatabaseProvider {
  if (/^postgres(ql)?:\/\//.test(databaseUrl)) {
    return "postgres";
  }
  if (/^mysql:\/\//.test(databaseUrl)) {
    return "mysql";
  }
  throw new Error("DATABASE_URL must use either mysql:// or postgresql:// for tests.");
}

export function getTestDatabaseSchemaPath(provider: TestDatabaseProvider): string {
  return provider === "postgres"
    ? "prisma/postgres/schema.prisma"
    : "prisma/mysql/schema.prisma";
}
