import Link from "next/link";
import type { StoreDoc } from "@/lib/store";
import { CATEGORY_ICON, CATEGORY_LABEL } from "@/lib/storeLabels";
import { naira } from "@/lib/format";
import AddToCart from "./AddToCart";

const COVER: Record<string, string> = {
  PROJECT: "from-ink-900 to-ink-700", CHAPTER: "from-ink-800 to-ink-500", TEMPLATE: "from-gold-600 to-gold-500",
  DATASET: "from-emerald-600 to-ink-700", GUIDE: "from-ink-700 to-gold-600", PAST_QUESTIONS: "from-ember-600 to-ink-800",
};

/** A typeset "book cover" so every document looks good without uploaded artwork. */
export function Cover({ d, big = false }: { d: Pick<StoreDoc, "category" | "title" | "level" | "field">; big?: boolean }) {
  return (
    <div className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${COVER[d.category]} text-parchment-50 ${big ? "aspect-[3/4] p-7" : "aspect-[4/3] p-4"}`}>
      <div className="absolute inset-y-0 left-0 w-2 bg-black/20" />
      <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full border border-white/10" />
      <div className="absolute -bottom-16 -right-6 h-40 w-40 rounded-full border border-gold-400/20" />
      <p className={`font-mono uppercase tracking-[0.2em] text-gold-400 ${big ? "text-xs" : "text-[9px]"}`}>{CATEGORY_ICON[d.category]} {CATEGORY_LABEL[d.category]}</p>
      <p className={`serif mt-3 font-semibold leading-snug ${big ? "text-3xl" : "line-clamp-3 text-[15px]"}`}>{d.title}</p>
      <p className={`absolute bottom-3 left-4 right-4 flex justify-between font-mono text-parchment-100/80 ${big ? "bottom-6 left-7 right-7 text-xs" : "text-[9px]"}`}>
        <span>{d.level} · {d.field}</span><span>ELITE</span>
      </p>
    </div>
  );
}

export default function DocCard({ d, owned = false }: { d: StoreDoc; owned?: boolean }) {
  return (
    <article className="card group flex flex-col overflow-hidden p-3 transition hover:-translate-y-0.5 hover:border-gold-500/40">
      <Link href={`/store/${d.slug}`}><Cover d={d} /></Link>
      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-3">
        <div className="flex flex-wrap gap-1.5 text-[11px]">
          <span className="chip bg-ink-900 text-gold-400">{d.level}</span>
          <span className="chip border border-ink-900/10 text-ink-500">{d.format}{d.pages ? ` · ${d.pages} pp` : ""}</span>
          {d.sales >= 10 && <span className="chip bg-gold-100 text-gold-600">Bestseller</span>}
        </div>
        <Link href={`/store/${d.slug}`} className="mt-2 line-clamp-2 font-semibold leading-snug hover:text-gold-600">{d.title}</Link>
        <p className="mt-1 line-clamp-2 flex-1 text-xs text-ink-500">{d.abstract}</p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="font-mono text-lg font-semibold">{naira(d.priceNgn)}</span>
          {owned ? <Link href="/library" className="btn-ghost !px-3 !py-1.5 !text-xs">✓ In your library</Link>
            : <AddToCart item={{ id: d.id, slug: d.slug, title: d.title, priceNgn: d.priceNgn, category: d.category }} compact />}
        </div>
      </div>
    </article>
  );
}
