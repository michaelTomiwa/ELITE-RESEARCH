import { asc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { route, json, fail } from "@/lib/api";
import { loadRequestFor } from "@/lib/access";

// GET /api/requests/:id — full workspace payload
export const GET = route<{ id: string }>(async ({ user, params }) => {
  const a = await loadRequestFor(user, params.id);
  if (!a) return fail("Not found", 404);
  const d = db();
  const [ms, ev, fl] = await Promise.all([
    d.select().from(schema.milestones).where(eq(schema.milestones.requestId, a.r.id)).orderBy(asc(schema.milestones.order)),
    d.select().from(schema.requestEvents).where(eq(schema.requestEvents.requestId, a.r.id)).orderBy(asc(schema.requestEvents.createdAt)),
    d.select().from(schema.files).where(eq(schema.files.requestId, a.r.id)),
  ]);
  const [expert] = a.r.expertId ? await d.select().from(schema.experts).where(eq(schema.experts.id, a.r.expertId)).limit(1) : [];
  return json({ request: a.r, viewerRole: a.as, milestones: ms, events: ev, files: fl, expert: expert ? { title: expert.title, displayName: expert.displayName, tier: expert.tier } : null });
});
