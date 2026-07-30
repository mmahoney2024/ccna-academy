import "server-only";

// Single Prisma instance for the web app, re-exported from the db package's
// singleton so hot-reload doesn't spawn new connection pools.
export { prisma } from "@ccna/db";
export type { User, Session } from "@ccna/db";
