import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { assertDatabaseEnv } from "@/lib/env";

const globalForPrisma = globalThis as unknown as { 
  prisma: PrismaClient;
  pool: Pool;
};

let dbClient: PrismaClient;

if (typeof window === "undefined") {
  assertDatabaseEnv(process.env);
  const connectionString = process.env.DATABASE_URL;
  
  if (process.env.NODE_ENV === "production") {
    const pool = new Pool({ connectionString });
    const adapter = new PrismaPg(pool);
    dbClient = new PrismaClient({ adapter });
  } else {
    // Development context caching to prevent HMR socket leak
    if (!globalForPrisma.pool) {
      globalForPrisma.pool = new Pool({ connectionString });
    }
    if (!globalForPrisma.prisma) {
      const adapter = new PrismaPg(globalForPrisma.pool);
      globalForPrisma.prisma = new PrismaClient({ adapter });
    }
    dbClient = globalForPrisma.prisma;
  }
} else {
  // Fail-safe client-side shim
  dbClient = {} as PrismaClient;
}

export const db = dbClient;
