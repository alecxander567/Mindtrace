import { prisma } from "../config/prisma.js";

interface CreateRefreshTokenData {
  userId: string;
  familyId: string;
  tokenHash: string;
  expiresAt: Date;
}

export const refreshTokenRepository = {
  create(data: CreateRefreshTokenData) {
    return prisma.refreshToken.create({ data });
  },

  findByHash(tokenHash: string) {
    return prisma.refreshToken.findUnique({ where: { tokenHash } });
  },

  revokeFamily(familyId: string) {
    return prisma.refreshToken.updateMany({
      where: { familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  },

  /**
   * Atomically revokes the old token and stores its replacement. Returns false
   * when another request already rotated (or revoked) the old token.
   */
  rotate(oldId: string, data: CreateRefreshTokenData): Promise<boolean> {
    return prisma.$transaction(async (tx) => {
      const revoked = await tx.refreshToken.updateMany({
        where: { id: oldId, revokedAt: null },
        data: { revokedAt: new Date() },
      });

      if (revoked.count === 0) {
        return false;
      }

      await tx.refreshToken.create({ data });
      return true;
    });
  },
};
