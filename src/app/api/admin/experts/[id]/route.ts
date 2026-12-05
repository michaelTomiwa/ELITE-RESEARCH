import { z } from "zod";
import { and, eq, ne } from "drizzle-orm";
import { db, schema } from "@/db";
import { TIERS } from "@/db/schema";
import { route, json, fail } from "@/lib/api";
import { TIER_TITLE } from "@/lib/demo";

const Body = z.object({
  verified: z.boolean().optional(), available: z.boolean().optional(), tier: z.enum(TIERS).optional(),
  codename: z.string().regex(/^[A-Z]{1,2}$/).optional(),
  baseRateNgn: z.number().int().min(0).optional(), maxActiveJobs: z.number().int().min(1).max(30).optional(),
  responseMins: z.number().int().min(1).max(1440).optional(),
});

// PATCH /api/admin/experts/:id — Elite manages its team: codename, tier, rate, capacity, availability
export const PATCH = route<{ id: string }>(async ({ req, params }) => {
  const { codename, ...b } = Body.parse(await req.json());
  const d = db();
  const [ex] = await d.select().from(schema.experts).where(eq(schema.experts.id, params.id)).limit(1);
  if (!ex) return fail("Not found", 404);
  if (b.verified && !codename && /^P[A-Z0-9]{5}$/.test(ex.displayName)) return fail("Assign a codename letter before approving.", 422);
  const tier = b.tier ?? ex.tier, title = TIER_TITLE[tier], name = codename ?? ex.displayName;
  if (codename || b.tier) {
    const [taken] = await d.select({ id: schema.experts.id }).from(schema.experts)
      .where(and(eq(schema.experts.title, title), eq(schema.experts.displayName, name), ne(schema.experts.id, ex.id))).limit(1);
    if (taken) return fail(`${title} ${name} is already used.`, 409);
  }
  await d.update(schema.experts).set({ ...b, title, displayName: name, slug: `${title.replace(/\W/g, "").toLowerCase()}-${name.toLowerCase()}` }).where(eq(schema.experts.id, ex.id));
  if (b.verified) await d.update(schema.users).set({ role: "EXPERT" }).where(and(eq(schema.users.id, ex.userId), ne(schema.users.role, "ADMIN")));
  return json({ ok: true });
}, { roles: ["ADMIN"] });
