import { execSync } from "node:child_process";
import { config } from "dotenv";
import { getTestDatabaseProvider, getTestDatabaseSchemaPath } from "./test-database.js";

export default function globalSetup(): void {
  config({ path: ".env.test" });

  const databaseUrl = process.env.DATABASE_URL ?? "";
  if (!databaseUrl.includes("_test")) {
    throw new Error("Refusing to run tests without a *_test DATABASE_URL.");
  }

  const provider = getTestDatabaseProvider(databaseUrl);
  const schemaPath = getTestDatabaseSchemaPath(provider);

  execSync(`npx prisma migrate deploy --schema ${schemaPath}`, {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: databaseUrl },
  });
}
