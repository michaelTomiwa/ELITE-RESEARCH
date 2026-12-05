import type { Config } from "drizzle-kit";
// Use the DIRECT or session-pooler URL (port 5432) for migrations: DIRECT_URL falls back to DATABASE_URL.
export default {
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url: (process.env.DIRECT_URL || process.env.DATABASE_URL)! },
} satisfies Config;
