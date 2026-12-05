import Link from "next/link";
const TABS = [["/admin", "Overview"], ["/admin/team", "Team"], ["/admin/store", "Document Store"]] as const;
export default function AdminNav({ at }: { at: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="eyebrow">Admin console</p><h1 className="mt-2 text-4xl font-semibold">Elite operations</h1></div>
      <nav className="flex gap-1 rounded-full border border-ink-900/10 bg-white p-1 text-sm font-semibold">
        {TABS.map(([h, l]) => <Link key={h} href={h} className={`rounded-full px-4 py-2 ${at === h ? "bg-ink-900 text-parchment-50" : "text-ink-700 hover:bg-parchment-100"}`}>{l}</Link>)}
      </nav>
    </div>
  );
}
