import Link from "next/link";
import { DOC_CATEGORIES } from "@/lib/storeLabels";
import DocCard from "@/components/DocCard";
import { currentUser } from "@/lib/auth";
import { hasDb } from "@/db";
import { CATEGORY_ICON, CATEGORY_LABEL, LEVEL_ORDER, listDocuments, ownedIds, storeFacets } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Document Store · Elite Research Institute", description: "Project materials, templates, guides, datasets and past questions prepared by the Elite Research Team. Instant download after payment." };

type SP = { q?: string; category?: string; level?: string; field?: string; sort?: string };

function href(sp: SP, patch: Partial<SP>) {
  const q = new URLSearchParams(Object.entries({ ...sp, ...patch }).filter(([, v]) => v) as [string, string][]);
  const s = q.toString();
  return s ? `/store?${s}` : "/store";
}

export default async function Store({ searchParams: sp }: { searchParams: SP }) {
  const [docs, facets, user] = await Promise.all([listDocuments(sp), storeFacets(), hasDb() ? currentUser() : null]);
  const owned = user ? await ownedIds(user.id) : new Set<string>();
  const filtered = !!(sp.q || sp.category || sp.level || sp.field);
  return (
    <>
      <section className="ink-grain text-parchment-50">
        <div className="container-x py-14 md:py-16">
          <p className="eyebrow !text-gold-400">Elite Document Store</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight md:text-5xl">Ready-made research materials, downloaded in seconds.</h1>
          <p className="mt-4 max-w-2xl text-ink-300">Complete projects, chapters, templates, guides, datasets and past questions, all prepared and checked by the Elite Research Team. Pay once with Paystack, then download from your library any time.</p>
          <form action="/store" className="mt-8 flex max-w-2xl gap-2">
            {sp.category && <input type="hidden" name="category" value={sp.category} />}
            <input name="q" defaultValue={sp.q} className="input !rounded-full !border-white/20 !bg-white !py-3.5" placeholder="Search a topic, e.g. ICT, regression, flipped classroom…" />
            <button className="btn-gold !rounded-full !px-6">Search</button>
          </form>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-ink-300">
            <li>✓ Instant download</li><li>✓ Free preview pages</li><li>✓ Copy licensed to you</li><li>✓ Secure Paystack checkout</li>
          </ul>
        </div>
      </section>

      <div className="container-x py-10">
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
          <Link href={href(sp, { category: undefined })} className={!sp.category ? "btn-ink !py-2 shrink-0" : "btn-ghost !py-2 shrink-0"}>All</Link>
          {DOC_CATEGORIES.map((c) => (
            <Link key={c} href={href(sp, { category: c })} className={sp.category === c ? "btn-ink !py-2 shrink-0" : "btn-ghost !py-2 shrink-0"}>{CATEGORY_ICON[c]} {CATEGORY_LABEL[c]}</Link>
          ))}
        </div>

        <form action="/store" className="mt-5 flex flex-wrap items-center gap-2 text-sm">
          {sp.q && <input type="hidden" name="q" value={sp.q} />}
          {sp.category && <input type="hidden" name="category" value={sp.category} />}
          <select name="level" defaultValue={sp.level ?? ""} className="input !w-auto !py-2"><option value="">Any level</option>{LEVEL_ORDER.filter((l) => facets.levels.includes(l)).map((l) => <option key={l}>{l}</option>)}</select>
          <select name="field" defaultValue={sp.field ?? ""} className="input !w-auto !py-2"><option value="">Any field</option>{facets.fields.map((f) => <option key={f}>{f}</option>)}</select>
          <select name="sort" defaultValue={sp.sort ?? ""} className="input !w-auto !py-2"><option value="">Newest</option><option value="popular">Most popular</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></select>
          <button className="btn-ghost !py-2">Apply</button>
          {filtered && <Link href="/store" className="text-ink-500 underline">Clear all</Link>}
          <span className="ml-auto text-ink-500">{docs.length} document{docs.length === 1 ? "" : "s"}</span>
        </form>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {docs.map((d) => <DocCard key={d.id} d={d} owned={owned.has(d.id)} />)}
        </div>
        {!docs.length && (
          <div className="card mt-6 p-10 text-center">
            <p className="serif text-xl font-semibold">Nothing matches that yet.</p>
            <p className="mt-2 text-sm text-ink-500">Tell the Concierge what you need. The Elite team can prepare it for you.</p>
            <Link href="/start" className="btn-gold mt-5">Request it from the team →</Link>
          </div>
        )}
        <p className="mt-12 text-center text-xs text-ink-500">Store documents are reference and learning materials. Use them to guide your own work, in line with your institution&apos;s academic integrity policy.</p>
      </div>
    </>
  );
}
