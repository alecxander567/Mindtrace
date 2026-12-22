import { prisma } from "../../src/config/prisma.js";

/** Removes all Phase 1 data. Child tables first to respect foreign keys. */
export async function resetDatabase(): Promise<void> {
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();
}

export { prisma };
