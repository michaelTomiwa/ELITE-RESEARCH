import { z } from "zod";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { ROLES } from "@/db/schema";
import { route, json } from "@/lib/api";

// PATCH /api/admin/users/:id { role } — e.g. give a blog writer the AUTHOR role
export const PATCH = route<{ id: string }>(async ({ req, params }) => {
  const { role } = z.object({ role: z.enum(ROLES) }).parse(await req.json());
  await db().update(schema.users).set({ role }).where(eq(schema.users.id, params.id));
  return json({ ok: true });
}, { roles: ["ADMIN"] });
