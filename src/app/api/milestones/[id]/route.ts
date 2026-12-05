import { z } from "zod";
import { and, eq, ne } from "drizzle-orm";
import { db, schema } from "@/db";
import { route, json, fail } from "@/lib/api";
import { loadRequestFor } from "@/lib/access";
import { newId } from "@/lib/ids";
import { initializePayment } from "@/lib/paystack";
import { logEvent } from "@/lib/events";

const Body = z.object({ action: z.enum(["pay", "submit", "release", "revise"]), note: z.string().max(2000).optional() });

/**
 * PATCH /api/milestones/:id
 *  pay     (client)  → Paystack checkout URL; money held in escrow
 *  submit  (expert)  → marks stage delivered for review
 *  release (client)  → approves stage; expert payout becomes due
 *  revise  (client)  → sends stage back with a note
 */
export const PATCH = route<{ id: string }>(async ({ user, req, params }) => {
  const { action, note } = Body.parse(await req.json());
  const d = db();
  const [m] = await d.select().from(schema.milestones).where(eq(schema.milestones.id, params.id)).limit(1);
  if (!m) return fail("Not found", 404);
  const a = await loadRequestFor(user, m.requestId);
  if (!a) return fail("Not found", 404);
  const r = a.r;
  const expertUserId = a.as === "expert" ? user.id : r.expertId
    ? (await d.select({ u: schema.experts.userId }).from(schema.experts).where(eq(schema.experts.id, r.expertId)).limit(1))[0]?.u : undefined;

  if (action === "pay") {
    if (a.as !== "client" || m.status !== "PENDING" || !r.expertId) return fail("Cannot pay this milestone now", 409);
    const [u] = await d.select().from(schema.users).where(eq(schema.users.id, user.id)).limit(1);
    const reference = `ERI_${r.ref}_${m.order}_${newId().slice(0, 6)}`;
    await d.insert(schema.payments).values({ id: newId(), userId: user.id, requestId: r.id, milestoneId: m.id, reference, amountNgn: m.amountNgn });
    const url = await initializePayment({
      email: u?.email ?? `${u?.phone}@clients.eliteresearch.ng`, amountNgn: m.amountNgn, reference,
      callbackUrl: `${process.env.APP_URL}/pay/callback`, metadata: { requestId: r.id, milestoneId: m.id },
    });
    return json({ url });
  }
  if (action === "submit") {
    if (a.as !== "expert" || !["FUNDED"].includes(m.status)) return fail("Stage must be funded first", 409);
    await d.update(schema.milestones).set({ status: "SUBMITTED" }).where(eq(schema.milestones.id, m.id));
    await d.update(schema.requests).set({ status: "IN_REVIEW", updatedAt: new Date() }).where(eq(schema.requests.id, r.id));
    await logEvent(r.id, "STAGE_DELIVERED", `“${m.title}” has been delivered. Review it and approve or request changes.${note ? " Note: " + note : ""}`, [r.clientId]);
    return json({ ok: true });
  }
  if (a.as !== "client" || m.status !== "SUBMITTED") return fail("Nothing to review", 409);
  if (action === "revise") {
    await d.update(schema.milestones).set({ status: "FUNDED" }).where(eq(schema.milestones.id, m.id));
    await d.update(schema.requests).set({ status: "REVISION", updatedAt: new Date() }).where(eq(schema.requests.id, r.id));
    await logEvent(r.id, "REVISION_REQUESTED", `Client asked for changes on “${m.title}”: ${note ?? ""}`, expertUserId ? [expertUserId] : []);
    return json({ ok: true });
  }
  // release
  await d.update(schema.milestones).set({ status: "RELEASED" }).where(eq(schema.milestones.id, m.id));
  const open = await d.select({ id: schema.milestones.id }).from(schema.milestones)
    .where(and(eq(schema.milestones.requestId, r.id), ne(schema.milestones.status, "RELEASED"))).limit(1);
  const done = open.length === 0;
  await d.update(schema.requests).set({ status: done ? "COMPLETED" : "AWAITING_PAYMENT", updatedAt: new Date() }).where(eq(schema.requests.id, r.id));
  if (done && r.expertId) {
    const [ex] = await d.select().from(schema.experts).where(eq(schema.experts.id, r.expertId)).limit(1);
    if (ex) await d.update(schema.experts).set({ activeJobs: Math.max(0, ex.activeJobs - 1) }).where(eq(schema.experts.id, ex.id));
  }
  await logEvent(r.id, done ? "COMPLETED" : "STAGE_APPROVED", done ? `“${r.title}” is complete. Thank you for choosing Elite!` : `“${m.title}” approved. Fund the next stage to continue.`, [r.clientId, ...(expertUserId ? [expertUserId] : [])]);
  return json({ ok: true, completed: done });
});
