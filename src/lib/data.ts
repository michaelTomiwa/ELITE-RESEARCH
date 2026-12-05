import { desc, eq } from "drizzle-orm";
import { db, hasDb, schema } from "@/db";
import { DEMO_EXPERTS, ExpertView } from "./demo";

// Public view of a team member: codename only. Never includes userId or the real name.
const toView = (x: typeof schema.experts.$inferSelect): ExpertView => ({
  id: x.id, slug: x.slug, title: x.title, displayName: x.displayName, tier: x.tier, headline: x.headline, bio: x.bio,
  fields: JSON.parse(x.fields), services: JSON.parse(x.services), baseRateNgn: x.baseRateNgn, rating: x.rating,
  reviewsCount: x.reviewsCount, activeJobs: x.activeJobs, maxActiveJobs: x.maxActiveJobs, verified: x.verified,
  available: x.available, responseMins: x.responseMins, initials: x.displayName.slice(0, 2),
});

const TIER_ORDER = { PROFESSOR: 0, DOCTOR: 1, MASTERS: 2, ANALYST: 3 } as const;

export async function getExperts(): Promise<ExpertView[]> {
  if (!hasDb()) return DEMO_EXPERTS;
  const rows = await db().select().from(schema.experts).where(eq(schema.experts.verified, true)).orderBy(desc(schema.experts.rating));
  return rows.map(toView).sort((a, b) => TIER_ORDER[a.tier] - TIER_ORDER[b.tier] || a.displayName.localeCompare(b.displayName));
}

export async function getExpert(slug: string) {
  if (!hasDb()) return DEMO_EXPERTS.find((x) => x.slug === slug) ?? null;
  const [row] = await db().select().from(schema.experts).where(eq(schema.experts.slug, slug)).limit(1);
  return row?.verified ? toView(row) : null;
}
