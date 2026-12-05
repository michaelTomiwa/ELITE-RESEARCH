import { createHmac } from "crypto";

const API = "https://api.paystack.co";
const key = () => process.env.PAYSTACK_SECRET_KEY ?? "";

export async function initializePayment(p: { email: string; amountNgn: number; reference: string; callbackUrl: string; metadata?: object }) {
  const res = await fetch(`${API}/transaction/initialize`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key()}`, "content-type": "application/json" },
    body: JSON.stringify({ email: p.email, amount: p.amountNgn * 100, reference: p.reference, callback_url: p.callbackUrl, metadata: p.metadata, currency: "NGN" }),
  });
  const data = await res.json();
  if (!data.status) throw new Error(data.message ?? "Paystack init failed");
  return data.data.authorization_url as string;
}

export async function verifyPayment(reference: string) {
  const res = await fetch(`${API}/transaction/verify/${encodeURIComponent(reference)}`, { headers: { Authorization: `Bearer ${key()}` } });
  const data = await res.json();
  return { ok: data?.data?.status === "success", amountNgn: Math.round((data?.data?.amount ?? 0) / 100) };
}

export const validWebhook = (raw: string, signature: string | null) =>
  !!signature && createHmac("sha512", key()).update(raw).digest("hex") === signature;
