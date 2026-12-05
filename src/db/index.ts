import { drizzle, PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// One client per server instance. On Vercel, point DATABASE_URL at Supabase's
// *transaction pooler* (port 6543); prepared statements are off for that reason.
// When DATABASE_URL is missing the app runs in DEMO MODE (read-only sample data).
const g = globalThis as unknown as { _eliteDb?: PostgresJsDatabase<typeof schema> };

export const hasDb = () =>
  !!process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("PASSWORD") && process.env.DEMO_MODE !== "1";

export function db() {
  if (!hasDb()) throw new Error("DATABASE_URL not configured (demo mode)");
  if (!g._eliteDb) {
    const client = postgres(process.env.DATABASE_URL!, { prepare: false, max: 5 });
    g._eliteDb = drizzle(client, { schema });
  }
  return g._eliteDb;
}
export { schema };
