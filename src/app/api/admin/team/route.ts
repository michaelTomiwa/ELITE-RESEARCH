import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { SERVICES, TIERS } from "@/db/schema";
import { route, json, fail } from "@/lib/api";
import { newId, referralCode } from "@/lib/ids";
import { TIER_TITLE } from "@/lib/demo";

const Body = z.object({
  email: z.string().email().max(190), realName: z.string().min(2).max(120), tier: z.enum(TIERS),
  codename: z.string().regex(/^[A-Z]{1,2}$/, "Use one or two capital letters, e.g. A"),
  headline: z.string().min(5).max(200), bio: z.string().min(20).max(2000),
  fields: z.array(z.string()).min(1).max(8), services: z.array(z.enum(SERVICES)).min(1),
  baseRateNgn: z.number().int().min(0), maxActiveJobs: z.number().int().min(1).max(30).default(5),
  responseMins: z.number().int().min(1).max(1440).default(30),
});

// POST /api/admin/team — add a member of the Elite Research Team.
// Clients see only "<title> <codename>"; the real name and email stay on the private user row.
export const POST = route(async ({ req }) => {
  const b = Body.parse(await req.json());
  const d = db();
  const title = TIER_TITLE[b.tier];
  const [taken] = await d.select({ id: schema.experts.id }).from(schema.experts)
    .where(and(eq(schema.experts.title, title), eq(schema.experts.displayName, b.codename))).limit(1);
  if (taken) return fail(`${title} ${b.codename} is already used. Pick another letter.`, 409);
  const email = b.email.toLowerCase();
  let [u] = await d.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
  if (u) {
    const [ex] = await d.select({ id: schema.experts.id }).from(schema.experts).where(eq(schema.experts.userId, u.id)).limit(1);
    if (ex) return fail("That email already belongs to a team member.", 409);
    await d.update(schema.users).set({ role: u.role === "ADMIN" ? "ADMIN" : "EXPERT", name: b.realName }).where(eq(schema.users.id, u.id));
  } else {
    const id = newId();
    await d.insert(schema.users).values({ id, email, name: b.realName, role: "EXPERT", referralCode: referralCode() });
    [u] = await d.select().from(schema.users).where(eq(schema.users.id, id)).limit(1);
  }
  const slug = `${title.replace(/\W/g, "").toLowerCase()}-${b.codename.toLowerCase()}`;
  await d.insert(schema.experts).values({
    id: newId(), userId: u.id, slug, title, displayName: b.codename, tier: b.tier, headline: b.headline, bio: b.bio,
    fields: JSON.stringify(b.fields), services: JSON.stringify(b.services), baseRateNgn: b.baseRateNgn,
    maxActiveJobs: b.maxActiveJobs, responseMins: b.responseMins, verified: true, available: true,
  });
  return json({ ok: true, slug }, 201);
}, { roles: ["ADMIN"] });
