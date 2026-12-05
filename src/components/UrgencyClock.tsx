"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { quote } from "@/lib/pricing";
import { naira, SERVICE_LABEL } from "@/lib/format";
import type { Service, Tier } from "@/db/schema";

// Signature widget: drag the deadline and watch each tier's price and availability update live.
const STOPS = [6, 12, 24, 48, 72, 120, 168, 336]; // hours
const label = (h: number) => (h < 24 ? `${h} hours` : h < 168 ? `${h / 24} days` : `${h / 168} week${h > 168 ? "s" : ""}`);
const TIERS: { t: Tier; name: string }[] = [
  { t: "PROFESSOR", name: "Professor" }, { t: "DOCTOR", name: "Doctorate" }, { t: "MASTERS", name: "Masters" }, { t: "ANALYST", name: "Analyst" },
];
const URG_COLOR: Record<string, string> = { EMERGENCY: "#C2410C", EXPRESS: "#C9A227", PRIORITY: "#3D5A86", STANDARD: "#1F7A5C" };

export default function UrgencyClock() {
  const [idx, setIdx] = useState(4);
  const [service, setService] = useState<Service>("DATA_ANALYSIS");
  const [level, setLevel] = useState("BSc");
  const hours = STOPS[idx];
  const deadline = useMemo(() => new Date(Date.now() + hours * 36e5), [hours]);
  const rows = TIERS.map((x) => ({ ...x, q: quote({ service, tier: x.t, deadline, level }) }));
  const urg = rows[0].q.urgency;
  const angle = (idx / (STOPS.length - 1)) * 270 - 135;

  return (
    <div className="card overflow-hidden">
      <div className="ink-grain flex items-center gap-5 p-5 text-parchment-50">
        <svg width="96" height="96" viewBox="0 0 100 100" className="shrink-0">
          <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="6" />
          <circle cx="50" cy="50" r="44" fill="none" stroke={URG_COLOR[urg]} strokeWidth="6" strokeLinecap="round"
            strokeDasharray={`${(1 - idx / (STOPS.length - 1)) * 207 + 20} 400`} transform="rotate(135 50 50)" />
          <line x1="50" y1="50" x2="50" y2="16" stroke="#F7F3EA" strokeWidth="2.5" strokeLinecap="round" transform={`rotate(${angle} 50 50)`} style={{ transition: "transform .3s" }} />
          <circle cx="50" cy="50" r="4" fill="#C9A227" />
        </svg>
        <div>
          <p className="eyebrow !text-gold-400">Urgency Clock</p>
          <p className="serif text-2xl font-semibold">Due in {label(hours)}</p>
          <span className="chip mt-1 text-white" style={{ background: URG_COLOR[urg] }}>{urg.toLowerCase()} lane</span>
        </div>
      </div>
      <div className="space-y-4 p-5">
        <input aria-label="Deadline" type="range" min={0} max={STOPS.length - 1} value={idx} onChange={(e) => setIdx(+e.target.value)} className="w-full accent-[#C9A227]" />
        <div className="grid grid-cols-2 gap-2">
          <select className="input !py-2" value={service} onChange={(e) => setService(e.target.value as Service)}>
            {Object.entries(SERVICE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select className="input !py-2" value={level} onChange={(e) => setLevel(e.target.value)}>
            {["OND", "HND", "BSc", "PGD", "MSc", "PhD"].map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
        <ul className="divide-y divide-ink-900/[0.06]">
          {rows.map((r) => (
            <li key={r.t} className="flex items-center justify-between py-2.5 text-sm">
              <span className="font-medium">{r.name}</span>
              <span className="font-mono font-medium tabular-nums">{naira(r.q.total)}</span>
            </li>
          ))}
        </ul>
        <Link href={`/start?service=${service}&level=${level}&hours=${hours}`} className="btn-ink w-full">Match me now →</Link>
      </div>
    </div>
  );
}
