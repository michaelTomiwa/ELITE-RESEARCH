import { z } from "zod";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { TIERS, SERVICES } from "@/db/schema";
import { route, json, fail } from "@/lib/api";
import { expertOf } from "@/lib/access";
import { newId, code } from "@/lib/ids";
import { TIER_TITLE } from "@/lib/demo";

const Body = z.object({
  realName: z.string().min(3).max(120), tier: z.enum(TIERS),
  headline: z.string().min(10).max(200), bio: z.string().min(50).max(4000),
  fields: z.array(z.string()).min(1).max(6), services: z.array(z.enum(SERVICES)).min(1),
  yearsExp: z.number().int().min(0).max(60), publications: z.number().int().min(0).default(0),
});

// POST /api/experts/apply — "Join the Elite Research Team". Enters the review queue unverified.
// The applicant's real name is stored privately; Elite assigns a public codename on approval.
export const POST = route(async ({ user, req }) => {
  if (await expertOf(user.id)) return fail("You already applied.", 409);
  const b = Body.parse(await req.json());
  const pending = `P${code(5)}`;
  await db().update(schema.users).set({ name: b.realName }).where(eq(schema.users.id, user.id));
  await db().insert(schema.experts).values({
    id: newId(), userId: user.id, slug: `pending-${pending.toLowerCase()}`, title: TIER_TITLE[b.tier], displayName: pending, tier: b.tier,
    headline: b.headline, bio: b.bio, fields: JSON.stringify(b.fields), services: JSON.stringify(b.services),
    yearsExp: b.yearsExp, publications: b.publications, baseRateNgn: 0, verified: false, available: false,
  });
  return json({ ok: true }, 201);
});
