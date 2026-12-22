import { execSync } from "node:child_process";
import { config } from "dotenv";

export default function globalSetup(): void {
  config({ path: ".env.test" });

  const databaseUrl = process.env.DATABASE_URL ?? "";
  if (!databaseUrl.includes("_test")) {
    throw new Error("Refusing to run tests without a *_test DATABASE_URL.");
  }

  execSync("npx prisma migrate deploy --schema prisma/mysql/schema.prisma", {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: databaseUrl },
  });
}
