import { route, json, fail } from "@/lib/api";
import { verifyPayment } from "@/lib/paystack";
import { fulfilPayment } from "@/lib/fulfil";

// GET /api/payments/verify?reference=... — browser callback after Paystack checkout
export const GET = route(async ({ req }) => {
  const reference = new URL(req.url).searchParams.get("reference");
  if (!reference) return fail("Missing reference");
  const v = await verifyPayment(reference);
  if (!v.ok) return json({ ok: false });
  const p = await fulfilPayment(reference, v.amountNgn);
  return json({ ok: true, requestId: p?.requestId ?? null, vaultItemId: p?.vaultItemId ?? null });
});
