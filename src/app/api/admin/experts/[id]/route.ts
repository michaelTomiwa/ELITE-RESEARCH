import { z } from "zod";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { TIERS } from "@/db/schema";
import { route, json } from "@/lib/api";

const Body = z.object({
  verified: z.boolean().optional(), available: z.boolean().optional(), tier: z.enum(TIERS).optional(),
  baseRateNgn: z.number().int().min(0).optional(), maxActiveJobs: z.number().int().min(1).max(30).optional(),
});

// PATCH /api/admin/experts/:id — Elite regulates experts: verify credentials, set tier, rate, capacity
export const PATCH = route<{ id: string }>(async ({ req, params }) => {
  const b = Body.parse(await req.json());
  await db().update(schema.experts).set(b).where(eq(schema.experts.id, params.id));
  if (b.verified) {
    const [ex] = await db().select().from(schema.experts).where(eq(schema.experts.id, params.id)).limit(1);
    if (ex) await db().update(schema.users).set({ role: "EXPERT" }).where(eq(schema.users.id, ex.userId));
  }
  return json({ ok: true });
}, { roles: ["ADMIN"] });
