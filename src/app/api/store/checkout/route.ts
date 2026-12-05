import { z } from "zod";
import { and, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { route, json, fail } from "@/lib/api";
import { code, newId } from "@/lib/ids";
import { initializePayment } from "@/lib/paystack";

const Body = z.object({ ids: z.array(z.string().max(32)).min(1).max(30) });

// POST /api/store/checkout { ids } — one Paystack checkout for everything in the cart
export const POST = route(async ({ user, req }) => {
  const { ids } = Body.parse(await req.json());
  const d = db();
  const docs = await d.select().from(schema.documents).where(and(inArray(schema.documents.id, ids), eq(schema.documents.published, true)));
  const owned = new Set((await d.select({ id: schema.documentAccess.documentId }).from(schema.documentAccess)
    .where(and(eq(schema.documentAccess.userId, user.id), inArray(schema.documentAccess.documentId, ids)))).map((r) => r.id));
  const buy = docs.filter((x) => !owned.has(x.id));
  if (!buy.length) return fail("You already own everything in your cart. Find it in your library.", 409);
  const total = buy.reduce((a, x) => a + x.priceNgn, 0);
  const [u] = await d.select().from(schema.users).where(eq(schema.users.id, user.id)).limit(1);
  const paymentId = newId(), reference = `ERS-${code(10)}`;
  await d.insert(schema.payments).values({ id: paymentId, userId: user.id, kind: "store", reference, amountNgn: total });
  await d.insert(schema.paymentItems).values(buy.map((x) => ({ id: newId(), paymentId, documentId: x.id, priceNgn: x.priceNgn })));
  try {
    const url = await initializePayment({
      email: u?.email ?? `${u?.phone}@clients.eliteresearch.ng`, amountNgn: total, reference,
      callbackUrl: `${process.env.APP_URL}/pay/callback`, metadata: { kind: "store", items: buy.map((x) => x.slug) },
    });
    return json({ url, reference, total, skipped: docs.length - buy.length });
  } catch (e) {
    console.error(e);
    return fail("Payments are not available right now. Please try again shortly, or WhatsApp Elite.", 502);
  }
});
