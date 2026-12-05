"use client";
import { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useCart } from "@/components/Cart";
import { Cover } from "@/components/DocCard";
import { naira } from "@/lib/format";

export default function CartPage() {
  const cart = useCart();
  const { status } = useSession();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function checkout() {
    if (status !== "authenticated") { window.location.href = "/login?next=/cart"; return; }
    setBusy(true); setErr("");
    const r = await fetch("/api/store/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ids: cart.items.map((i) => i.id) }) });
    const d = await r.json().catch(() => ({}));
    if (r.ok && d.url) { cart.clear(); window.location.href = d.url; return; }
    setBusy(false);
    setErr(r.status === 503 ? "The store is in demo mode. Checkout opens once the database is connected." : d.error ?? "Checkout failed. Please try again.");
  }

  return (
    <div className="container-x max-w-4xl py-12">
      <p className="eyebrow">Your cart</p>
      <h1 className="mt-2 text-4xl font-semibold">{cart.items.length ? `${cart.items.length} document${cart.items.length > 1 ? "s" : ""} ready to buy` : "Your cart is empty"}</h1>
      {!cart.items.length ? (
        <div className="card mt-8 p-10 text-center"><p className="text-ink-500">Browse projects, templates and guides prepared by the Elite team.</p><Link href="/store" className="btn-gold mt-5">Go to the store →</Link></div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-[1fr_300px]">
          <ul className="card divide-y divide-ink-900/[0.06]">
            {cart.items.map((i) => (
              <li key={i.id} className="flex items-center gap-4 p-4">
                <div className="w-20 shrink-0"><Cover d={{ category: i.category as any, title: "", level: "", field: "" }} /></div>
                <Link href={`/store/${i.slug}`} className="min-w-0 flex-1 font-medium leading-snug hover:text-gold-600">{i.title}</Link>
                <span className="font-mono font-semibold">{naira(i.priceNgn)}</span>
                <button onClick={() => cart.remove(i.id)} className="text-sm text-ink-500 hover:text-ember-600" aria-label={`Remove ${i.title}`}>✕</button>
              </li>
            ))}
          </ul>
          <aside className="card h-fit p-6">
            <div className="flex justify-between text-sm"><span className="text-ink-500">Items</span><span>{cart.items.length}</span></div>
            <div className="mt-2 flex items-baseline justify-between border-t border-ink-900/[0.06] pt-3"><span className="font-semibold">Total</span><span className="font-mono text-2xl font-semibold">{naira(cart.total)}</span></div>
            <button onClick={checkout} disabled={busy} className="btn-gold mt-5 w-full !py-3">{busy ? "Opening Paystack…" : status === "authenticated" ? "Pay with Paystack" : "Sign in to pay"}</button>
            {err && <p className="mt-3 text-sm text-ember-600">{err}</p>}
            <p className="mt-4 text-xs text-ink-500">Card, bank transfer or USSD. Your documents appear in your library as soon as payment is confirmed.</p>
            <Link href="/store" className="mt-4 block text-center text-sm font-semibold text-gold-600">← Keep browsing</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
