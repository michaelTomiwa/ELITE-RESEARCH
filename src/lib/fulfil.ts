import { and, eq, ne } from "drizzle-orm";
import { db, schema } from "@/db";
import { newId } from "./ids";
import { logEvent } from "./events";

/** Idempotent: called by both the Paystack webhook and the browser callback. */
export async function fulfilPayment(reference: string, paidNgn: number) {
  const d = db();
  const [p] = await d.select().from(schema.payments).where(eq(schema.payments.reference, reference)).limit(1);
  if (!p || p.status === "success") return p;
  if (paidNgn < p.amountNgn) { await d.update(schema.payments).set({ status: "failed" }).where(eq(schema.payments.id, p.id)); return p; }
  await d.update(schema.payments).set({ status: "success" }).where(eq(schema.payments.id, p.id));

  if (p.milestoneId && p.requestId) {
    await d.update(schema.milestones).set({ status: "FUNDED" }).where(eq(schema.milestones.id, p.milestoneId));
    await d.update(schema.requests).set({ status: "IN_PROGRESS", updatedAt: new Date() }).where(eq(schema.requests.id, p.requestId));
    const [r] = await d.select().from(schema.requests).where(eq(schema.requests.id, p.requestId)).limit(1);
    const [ex] = r?.expertId ? await d.select().from(schema.experts).where(eq(schema.experts.id, r.expertId)).limit(1) : [];
    await logEvent(p.requestId, "PAYMENT_RECEIVED", `₦${p.amountNgn.toLocaleString()} is safe in Elite escrow. Work has started.`, [p.userId, ...(ex ? [ex.userId] : [])]);
  }
  if (p.vaultItemId) {
    await d.insert(schema.vaultAccess).values({ id: newId(), userId: p.userId, vaultItemId: p.vaultItemId }).onConflictDoNothing();
  }

  // Referral: referrer earns on the referred client's FIRST successful payment.
  const [u] = await d.select().from(schema.users).where(eq(schema.users.id, p.userId)).limit(1);
  if (u?.referredById) {
    const prior = await d.select({ id: schema.payments.id }).from(schema.payments)
      .where(and(eq(schema.payments.userId, u.id), eq(schema.payments.status, "success"), ne(schema.payments.id, p.id))).limit(1);
    if (!prior.length) {
      const pct = Number(process.env.REFERRAL_PERCENT ?? 5) / 100;
      await d.insert(schema.referralEarnings).values({ id: newId(), earnerId: u.referredById, paymentId: p.id, amountNgn: Math.round(p.amountNgn * pct) });
    }
  }
  return p;
}
