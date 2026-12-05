import Link from "next/link";
import type { ExpertView } from "@/lib/demo";
import { TIER_LABEL, naira } from "@/lib/format";

export const TIER_STYLE: Record<string, string> = {
  PROFESSOR: "bg-ink-900 text-gold-400", DOCTOR: "bg-gold-100 text-gold-600", MASTERS: "bg-emerald-100 text-emerald-600", ANALYST: "bg-parchment-200 text-ink-700",
};

export function Avatar({ initials, tier, size = 56 }: { initials: string; tier: string; size?: number }) {
  const ring = tier === "PROFESSOR" ? "#C9A227" : tier === "DOCTOR" ? "#DDBB4E" : "#93A6C4";
  return (
    <span className="serif relative inline-flex shrink-0 items-center justify-center rounded-full bg-ink-900 font-semibold text-parchment-50"
      style={{ width: size, height: size, fontSize: size * 0.34, boxShadow: `0 0 0 2px #fff, 0 0 0 4px ${ring}` }}>
      {initials}
    </span>
  );
}

export function Seal() {
  return (
    <span title="Credentials verified by Elite" className="chip bg-gold-100 text-gold-600">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1l3 2.6 3.9-.4.9 3.8 3.4 2-1.6 3.6 1.6 3.6-3.4 2-.9 3.8-3.9-.4L12 23l-3-2.6-3.9.4-.9-3.8-3.4-2L2.4 11.4.8 7.8l3.4-2 .9-3.8 3.9.4z"/><path d="M10.4 15.6l-3.2-3.2 1.4-1.4 1.8 1.8 4.8-4.8 1.4 1.4z" fill="#fff"/></svg>
      Elite Verified
    </span>
  );
}

export default function ExpertCard({ e }: { e: ExpertView }) {
  return (
    <Link href={`/experts/${e.slug}`} className="card group flex flex-col p-5 transition hover:-translate-y-0.5 hover:border-gold-500/40">
      <div className="flex items-start gap-4">
        <Avatar initials={e.initials} tier={e.tier} />
        <div className="min-w-0">
          <p className="serif text-lg font-semibold leading-tight">{e.title} {e.displayName}</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <span className={`chip ${TIER_STYLE[e.tier]}`}>{TIER_LABEL[e.tier]}</span>
            {e.verified && <Seal />}
          </div>
        </div>
      </div>
      <p className="mt-4 line-clamp-2 text-sm text-ink-700">{e.headline}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {e.fields.slice(0, 3).map((f) => <span key={f} className="chip border border-ink-900/10 text-ink-500">{f}</span>)}
      </div>
      <div className="mt-auto flex items-end justify-between border-t border-ink-900/[0.06] pt-4 mt-5 text-sm">
        <span><span className="font-semibold">★ {e.rating.toFixed(1)}</span> <span className="text-ink-500">({e.reviewsCount})</span></span>
        <span className="text-ink-500">replies ~{e.responseMins < 60 ? `${e.responseMins}m` : `${Math.round(e.responseMins / 60)}h`}</span>
        <span className="font-semibold text-ink-900">from {naira(e.baseRateNgn)}</span>
      </div>
    </Link>
  );
}
