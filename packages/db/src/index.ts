import { PrismaClient } from "@prisma/client";

export * from "@prisma/client";

/**
 * Shared PrismaClient singleton. In development the instance is stashed on
 * globalThis so Next.js hot-reload / repeated imports don't open a new pool
 * on every reload.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma: PrismaClient =
  globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
