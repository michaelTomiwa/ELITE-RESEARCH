import { NextResponse } from "next/server";
import { validWebhook } from "@/lib/paystack";
import { fulfilPayment } from "@/lib/fulfil";

// POST /api/payments/webhook — set this URL in Paystack Dashboard > Settings > API Keys & Webhooks
export async function POST(req: Request) {
  const raw = await req.text();
  if (!validWebhook(raw, req.headers.get("x-paystack-signature"))) return new NextResponse("bad signature", { status: 401 });
  const evt = JSON.parse(raw);
  if (evt.event === "charge.success") await fulfilPayment(evt.data.reference, Math.round(evt.data.amount / 100));
  return NextResponse.json({ received: true });
}
