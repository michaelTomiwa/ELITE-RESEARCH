import { z } from "zod";
import { db, schema } from "@/db";
import { TIERS, SERVICES } from "@/db/schema";
import { route, json, fail } from "@/lib/api";
import { expertOf } from "@/lib/access";
import { newId, code } from "@/lib/ids";

const Body = z.object({
  title: z.string().max(20), displayName: z.string().min(3).max(120), tier: z.enum(TIERS),
  headline: z.string().min(10).max(200), bio: z.string().min(50).max(4000),
  fields: z.array(z.string()).min(1).max(6), services: z.array(z.enum(SERVICES)).min(1),
  yearsExp: z.number().int().min(0).max(60), publications: z.number().int().min(0).default(0),
});

// POST /api/experts/apply — goes into the vetting queue (verified=false) until Elite admin approves
export const POST = route(async ({ user, req }) => {
  if (await expertOf(user.id)) return fail("You already applied.", 409);
  const b = Body.parse(await req.json());
  const slug = `${b.displayName.toLowerCase().replace(/[^a-z]+/g, "-")}-${code(4).toLowerCase()}`;
  await db().insert(schema.experts).values({
    id: newId(), userId: user.id, slug, ...b, fields: JSON.stringify(b.fields), services: JSON.stringify(b.services),
    baseRateNgn: 0, verified: false,
  });
  return json({ ok: true, slug }, 201);
});
