"use client";
import { useState } from "react";
export default function BuyButton({ id }: { id: string }) {
  const [busy, setBusy] = useState(false);
  async function buy() {
    setBusy(true);
    const r = await fetch(`/api/vault/${id}`, { method: "POST" });
    const d = await r.json(); setBusy(false);
    if (r.status === 401) window.location.href = "/login?next=/vault";
    else if (d.url) window.location.href = d.url; else alert(d.error);
  }
  return <button onClick={buy} disabled={busy} className="btn-ink !py-2">{busy ? "…" : "Get access"}</button>;
}
