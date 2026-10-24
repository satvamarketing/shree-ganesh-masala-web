import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "@/generated/prisma/client";

/**
 * One Prisma client per server process. In development, Next.js reloads
 * modules on every change, so the client is parked on globalThis rather than
 * opening a new connection pool each time.
 *
 * A parked client is reused only while it knows every table: after a
 * migration adds one (and `prisma generate` runs), a running `next dev` would
 * otherwise keep the old client and fail with "reading 'findMany'" until
 * restarted. Seen when milestone 4 added tables under a running dev server.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set");
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

function knowsEveryModel(client: PrismaClient): boolean {
  return Object.values(Prisma.ModelName).every(
    (name) => (client as unknown as Record<string, unknown>)[name[0].toLowerCase() + name.slice(1)] !== undefined,
  );
}

const parked = globalForPrisma.prisma;
export const prisma = parked && knowsEveryModel(parked) ? parked : createClient();

if (process.env.NODE_ENV !== "production") {
  if (parked && parked !== prisma) void parked.$disconnect();
  globalForPrisma.prisma = prisma;
}
