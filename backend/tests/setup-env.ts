import { config } from "dotenv";

config({ path: ".env.test" });

const databaseUrl = process.env.DATABASE_URL ?? "";

if (process.env.NODE_ENV !== "test" || !databaseUrl.includes("_test")) {
  throw new Error(
    "Tests must run with NODE_ENV=test and a DATABASE_URL pointing at a *_test database. " +
      "Copy .env.test.example to .env.test and configure it.",
  );
}
