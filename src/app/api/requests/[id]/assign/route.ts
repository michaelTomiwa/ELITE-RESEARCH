import { z } from "zod";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { route, json, fail } from "@/lib/api";
import { loadRequestFor } from "@/lib/access";
import { logEvent } from "@/lib/events";
import { quote, milestonePlan } from "@/lib/pricing";
import { newId } from "@/lib/ids";

// POST /api/requests/:id/assign { expertId } — client picks from shortlist, or admin reassigns
export const POST = route<{ id: string }>(async ({ user, req, params }) => {
  const { expertId } = z.object({ expertId: z.string() }).parse(await req.json());
  const a = await loadRequestFor(user, params.id);
  if (!a || a.as === "expert") return fail("Not allowed", 403);
  if (!["MATCHING", "AWAITING_PAYMENT"].includes(a.r.status) && a.as !== "admin") return fail("Work already started", 409);
  const [ex] = await db().select().from(schema.experts).where(eq(schema.experts.id, expertId)).limit(1);
  if (!ex || !ex.verified) return fail("Expert unavailable", 404);
  const q = quote({ service: a.r.service, tier: ex.tier, deadline: a.r.deadline, level: a.r.level, pages: a.r.pages });
  await db().update(schema.requests).set({ expertId, quoteNgn: q.total, platformFeeNgn: q.platformFee, status: "AWAITING_PAYMENT", updatedAt: new Date() }).where(eq(schema.requests.id, a.r.id));
  if (a.r.status !== "IN_PROGRESS") {
    await db().delete(schema.milestones).where(eq(schema.milestones.requestId, a.r.id));
    await db().insert(schema.milestones).values(milestonePlan(a.r.service, q.total).map((m) => ({ id: newId(), requestId: a.r.id, order: m.order, title: m.title, amountNgn: m.amountNgn })));
  }
  await logEvent(a.r.id, "EXPERT_ASSIGNED", `${ex.title} ${ex.displayName} is now on “${a.r.title}”.`, [a.r.clientId, ex.userId]);
  return json({ ok: true, quote: q });
});
