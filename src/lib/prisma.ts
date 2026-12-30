import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  dbUnavailableUntil: number | undefined;
};

const DB_COOLDOWN_MS = 60_000;

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL;
  return Boolean(url && url.trim().length > 0 && !url.includes("ep-example"));
}

/**
 * Returns true when DATABASE_URL is configured and we aren't currently in
 * a short backoff cooldown after an unreachable-database error.
 */
export function isDatabaseAvailable(): boolean {
  if (!isDatabaseConfigured()) return false;
  const until = globalForPrisma.dbUnavailableUntil ?? 0;
  return Date.now() >= until;
}

export function markDatabaseUnavailable(): void {
  globalForPrisma.dbUnavailableUntil = Date.now() + DB_COOLDOWN_MS;
}

export function markDatabaseAvailable(): void {
  globalForPrisma.dbUnavailableUntil = 0;
}

/**
 * Runs a Prisma read with a fast timeout so an unreachable remote database
 * never stalls SSR or API responses.
 */
export async function withDatabaseTimeout<T>(
  promise: Promise<T>,
  timeoutMs = 1500,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error("Database connection timed out"));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    // Keep server/browser consoles clean; services handle fallbacks gracefully
    log: [],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
