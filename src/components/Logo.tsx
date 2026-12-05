export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden>
        <circle cx="20" cy="20" r="19" fill={light ? "#F7F3EA" : "#0B1F3A"} />
        <circle cx="20" cy="20" r="15.5" fill="none" stroke="#C9A227" strokeWidth="1" />
        <path d="M13 13h14v2.6h-10.6v3.4h8.6v2.6h-8.6v3.8H27V28H13z" fill="#C9A227" />
      </svg>
      <span className="leading-none">
        <span className={`serif block text-[17px] font-semibold ${light ? "text-parchment-50" : "text-ink-900"}`}>Elite Research</span>
        <span className={`block text-[9.5px] font-semibold uppercase tracking-[0.28em] ${light ? "text-gold-400" : "text-gold-600"}`}>Institute</span>
      </span>
    </span>
  );
}
