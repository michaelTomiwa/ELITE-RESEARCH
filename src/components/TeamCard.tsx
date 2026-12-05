import Link from "next/link";
import type { ExpertView } from "@/lib/demo";
import { TIER_LABEL, naira } from "@/lib/format";

export const TIER_STYLE: Record<string, string> = {
  PROFESSOR: "bg-ink-900 text-gold-400", DOCTOR: "bg-gold-100 text-gold-600", MASTERS: "bg-emerald-100 text-emerald-600", ANALYST: "bg-parchment-200 text-ink-700",
};
const RING: Record<string, string> = { PROFESSOR: "#C9A227", DOCTOR: "#DDBB4E", MASTERS: "#1F7A5C", ANALYST: "#93A6C4" };

/** Codename monogram: the tier title over the letter, never a face or real initials. */
export function Avatar({ initials, tier, title, size = 56 }: { initials: string; tier: string; title?: string; size?: number }) {
  return (
    <span className="relative inline-flex shrink-0 flex-col items-center justify-center rounded-full bg-ink-900 text-parchment-50"
      style={{ width: size, height: size, boxShadow: `0 0 0 2px #fff, 0 0 0 4px ${RING[tier] ?? "#93A6C4"}` }}>
      {title && size >= 44 && <span className="font-mono uppercase leading-none text-gold-400" style={{ fontSize: size * 0.16 }}>{title.replace(".", "")}</span>}
      <span className="serif font-semibold leading-none" style={{ fontSize: size * (title && size >= 44 ? 0.38 : 0.42) }}>{initials}</span>
    </span>
  );
}

export function Seal() {
  return (
    <span title="A vetted member of the Elite Research Team" className="chip bg-gold-100 text-gold-600">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1l3 2.6 3.9-.4.9 3.8 3.4 2-1.6 3.6 1.6 3.6-3.4 2-.9 3.8-3.9-.4L12 23l-3-2.6-3.9.4-.9-3.8-3.4-2L2.4 11.4.8 7.8l3.4-2 .9-3.8 3.9.4z"/><path d="M10.4 15.6l-3.2-3.2 1.4-1.4 1.8 1.8 4.8-4.8 1.4 1.4z" fill="#fff"/></svg>
      Elite Team
    </span>
  );
}

export const replyLabel = (m: number) => (m < 60 ? `${m} min` : `${Math.round(m / 60)} h`);

export function Rating({ rating, count }: { rating: number; count: number }) {
  if (!count) return <span className="text-ink-500">New desk</span>;
  return <span><span className="font-semibold">★ {rating.toFixed(1)}</span> <span className="text-ink-500">({count})</span></span>;
}

export default function TeamCard({ e }: { e: ExpertView }) {
  const open = e.available && e.activeJobs < e.maxActiveJobs;
  return (
    <Link href={`/team/${e.slug}`} className="card group flex flex-col p-5 transition hover:-translate-y-0.5 hover:border-gold-500/40">
      <div className="flex items-start gap-4">
        <Avatar initials={e.initials} tier={e.tier} title={e.title} />
        <div className="min-w-0">
          <p className="serif text-lg font-semibold leading-tight">{e.title} {e.displayName}</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <span className={`chip ${TIER_STYLE[e.tier]}`}>{TIER_LABEL[e.tier]}</span>
            <Seal />
          </div>
        </div>
      </div>
      <p className="mt-4 line-clamp-2 text-sm font-medium text-ink-900">{e.headline}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {e.fields.slice(0, 3).map((f) => <span key={f} className="chip border border-ink-900/10 text-ink-500">{f}</span>)}
      </div>
      <div className="mt-auto flex items-end justify-between gap-2 border-t border-ink-900/[0.06] pt-4 mt-5 text-sm">
        <span className="flex items-center gap-1.5"><span className={`inline-block h-2 w-2 rounded-full ${open ? "bg-emerald-600" : "bg-ember-600"}`} />{open ? "Taking work" : "Fully booked"}</span>
        <span className="text-ink-500">replies ~{replyLabel(e.responseMins)}</span>
        <span className="font-semibold text-ink-900">from {naira(e.baseRateNgn)}</span>
      </div>
    </Link>
  );
}
