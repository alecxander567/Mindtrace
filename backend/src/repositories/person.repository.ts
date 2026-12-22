import type { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";

export const personRepository = {
  listByUser(userId: string, status?: string) {
    return prisma.personProfile.findMany({
      where: { userId, ...(status ? { monitoringStatus: status } : {}) },
      orderBy: { updatedAt: "desc" },
    });
  },

  findByIdForUser(id: string, userId: string) {
    return prisma.personProfile.findFirst({ where: { id, userId } });
  },

  create(data: Prisma.PersonProfileUncheckedCreateInput) {
    return prisma.personProfile.create({ data });
  },

  update(id: string, data: Prisma.PersonProfileUpdateInput) {
    return prisma.personProfile.update({ where: { id }, data });
  },

  delete(id: string) {
    return prisma.personProfile.delete({ where: { id } });
  },
};
