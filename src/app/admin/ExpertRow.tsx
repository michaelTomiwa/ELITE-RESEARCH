"use client";
import { useState } from "react";
import { naira } from "@/lib/format";

export default function ExpertRow({ e }: { e: { id: string; name: string; tier: string; tierLabel: string; load: string; rating: number; baseRateNgn: number; verified: boolean } }) {
  const [verified, setVerified] = useState(e.verified);
  const [rate, setRate] = useState(e.baseRateNgn);
  async function patch(body: object) {
    const r = await fetch(`/api/admin/experts/${e.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) alert("Update failed");
  }
  return (
    <tr className="border-b border-ink-900/[0.05] last:border-0">
      <td className="p-3 font-medium">{e.name}</td><td className="p-3">{e.tierLabel}</td><td className="p-3">{e.load}</td><td className="p-3">★ {e.rating}</td>
      <td className="p-3"><input type="number" className="input !w-28 !py-1.5" value={rate} onChange={(x) => setRate(+x.target.value)} onBlur={() => patch({ baseRateNgn: rate })} title={naira(rate)} /></td>
      <td className="p-3">
        <button onClick={() => { setVerified(!verified); patch({ verified: !verified }); }} className={verified ? "chip bg-emerald-100 text-emerald-600" : "chip bg-ember-100 text-ember-600"}>
          {verified ? "✓ Verified" : "Pending: click to verify"}
        </button>
      </td>
    </tr>
  );
}
