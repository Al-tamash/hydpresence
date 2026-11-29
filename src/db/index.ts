import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

type NeonDb = ReturnType<typeof drizzle<typeof schema>>;

let cachedDb: NeonDb | null = null;

/**
 * Lazily initializes the Neon PostgreSQL client over HTTP when DATABASE_URL is configured.
 * Returns null in zero-config local/demo environments so the repository can fall back cleanly.
 */
export function getNeonDb(): NeonDb | null {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return null;

  if (!cachedDb) {
    const sql = neon(url);
    cachedDb = drizzle(sql, { schema });
  }

  return cachedDb;
}
