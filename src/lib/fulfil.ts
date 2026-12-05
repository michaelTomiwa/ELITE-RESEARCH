import { and, eq, ne, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { newId } from "./ids";
import { logEvent } from "./events";
import { sendEmail, sendSms } from "./notify";

/** Idempotent: called by both the Paystack webhook and the browser callback. */
export async function fulfilPayment(reference: string, paidNgn: number) {
  const d = db();
  const [p] = await d.select().from(schema.payments).where(eq(schema.payments.reference, reference)).limit(1);
  if (!p || p.status === "success") return p;
  if (paidNgn < p.amountNgn) { await d.update(schema.payments).set({ status: "failed" }).where(eq(schema.payments.id, p.id)); return p; }
  // Claim the payment atomically so a webhook and a browser callback can't both fulfil it.
  const claimed = await d.update(schema.payments).set({ status: "success" })
    .where(and(eq(schema.payments.id, p.id), ne(schema.payments.status, "success"))).returning({ id: schema.payments.id });
  if (!claimed.length) return p;

  if (p.milestoneId && p.requestId) {
    await d.update(schema.milestones).set({ status: "FUNDED" }).where(eq(schema.milestones.id, p.milestoneId));
    await d.update(schema.requests).set({ status: "IN_PROGRESS", updatedAt: new Date() }).where(eq(schema.requests.id, p.requestId));
    const [r] = await d.select().from(schema.requests).where(eq(schema.requests.id, p.requestId)).limit(1);
    const [ex] = r?.expertId ? await d.select().from(schema.experts).where(eq(schema.experts.id, r.expertId)).limit(1) : [];
    await logEvent(p.requestId, "PAYMENT_RECEIVED", `₦${p.amountNgn.toLocaleString()} is safe in Elite escrow. Work has started.`, [p.userId, ...(ex ? [ex.userId] : [])]);
  }

  if (p.kind === "store") {
    const items = await d.select({ documentId: schema.paymentItems.documentId, title: schema.documents.title })
      .from(schema.paymentItems).innerJoin(schema.documents, eq(schema.documents.id, schema.paymentItems.documentId))
      .where(eq(schema.paymentItems.paymentId, p.id));
    for (const it of items) {
      await d.insert(schema.documentAccess).values({ id: newId(), userId: p.userId, documentId: it.documentId, paymentId: p.id }).onConflictDoNothing();
      await d.update(schema.documents).set({ sales: sql`${schema.documents.sales} + 1` }).where(eq(schema.documents.id, it.documentId));
    }
    const [u] = await d.select().from(schema.users).where(eq(schema.users.id, p.userId)).limit(1);
    const list = items.map((i) => `• ${i.title}`).join("\n");
    await d.insert(schema.notifications).values({ id: newId(), userId: p.userId, title: "Your documents are ready", body: list, link: "/library" });
    const text = `Thank you for your order ${p.reference} (₦${p.amountNgn.toLocaleString()}).\n\n${list}\n\nDownload them any time from your library: ${process.env.APP_URL}/library`;
    if (u?.email) sendEmail(u.email, "Your Elite documents are ready", text).catch(console.error);
    else if (u?.phone) sendSms(u.phone, `Elite: order ${p.reference} paid. Download your documents at ${process.env.APP_URL}/library`).catch(console.error);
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
