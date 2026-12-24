import { prisma } from "../config/prisma.js";

export const healthRepository = {
  /** Minimal connectivity probe used only by the readiness endpoint. */
  async pingDatabase(): Promise<void> {
    await prisma.$queryRaw`SELECT 1`;
  },
};
