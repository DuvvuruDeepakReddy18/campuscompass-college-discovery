import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  campusCompassPrisma?: PrismaClient;
};

export function getPrisma() {
  if (!process.env.DATABASE_URL || process.env.USE_MOCK_DATA === "true") {
    return null;
  }

  if (!globalForPrisma.campusCompassPrisma) {
    globalForPrisma.campusCompassPrisma = new PrismaClient();
  }

  return globalForPrisma.campusCompassPrisma;
}
