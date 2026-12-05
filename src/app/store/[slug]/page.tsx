import Link from "next/link";
import { notFound } from "next/navigation";
import { hasDb } from "@/db";
import { currentUser } from "@/lib/auth";
import { Cover } from "@/components/DocCard";
import DocCard from "@/components/DocCard";
import AddToCart from "@/components/AddToCart";
import { CATEGORY_LABEL, fileSizeLabel, getDocument, listDocuments, ownedIds } from "@/lib/store";
import { naira } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const d = await getDocument(params.slug);
  return d ? { title: `${d.title} · Elite Document Store`, description: d.abstract } : {};
}

export default async function DocumentPage({ params }: { params: { slug: string } }) {
  const d = await getDocument(params.slug);
  if (!d) notFound();
  const user = hasDb() ? await currentUser() : null;
  const owned = user ? (await ownedIds(user.id)).has(d.id) : false;
  const related = (await listDocuments({ field: d.field })).filter((x) => x.id !== d.id).slice(0, 4);
  const contents = d.contents.split("\n").map((s) => s.trim()).filter(Boolean);
  const item = { id: d.id, slug: d.slug, title: d.title, priceNgn: d.priceNgn, category: d.category };
  return (
    <div className="container-x py-10">
      <nav className="text-sm text-ink-500"><Link href="/store" className="hover:text-ink-900">Store</Link> / <Link href={`/store?category=${d.category}`} className="hover:text-ink-900">{CATEGORY_LABEL[d.category]}</Link></nav>
      <div className="mt-6 grid gap-10 lg:grid-cols-[320px_1fr_300px]">
        <div><Cover d={d} big /></div>
        <article>
          <div className="flex flex-wrap gap-2 text-[11px]">
            <span className="chip bg-ink-900 text-gold-400">{d.level}</span>
            <span className="chip bg-parchment-200 text-ink-700">{d.field}</span>
            <span className="chip border border-ink-900/10 text-ink-500">{d.year}</span>
          </div>
          <h1 className="mt-4 text-3xl font-semibold leading-tight md:text-4xl">{d.title}</h1>
          <p className="mt-4 leading-relaxed text-ink-700">{d.abstract}</p>
          {contents.length > 0 && (
            <>
              <h2 className="mt-8 text-xl font-semibold">What&apos;s inside</h2>
              <ol className="mt-3 divide-y divide-ink-900/[0.06] rounded-xl border border-ink-900/[0.07] bg-white">
                {contents.map((c, i) => <li key={i} className="flex gap-3 px-4 py-2.5 text-sm"><span className="font-mono text-gold-600">{String(i + 1).padStart(2, "0")}</span>{c}</li>)}
              </ol>
            </>
          )}
          <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[["Format", d.format], ["Pages", d.pages ? String(d.pages) : "—"], ["File size", fileSizeLabel(d.fileSize) || "—"], ["Prepared by", "Elite Team"]].map(([k, v]) => (
              <div key={k} className="card p-3"><dt className="text-[11px] text-ink-500">{k}</dt><dd className="mt-0.5 font-semibold">{v}</dd></div>
            ))}
          </dl>
        </article>
        <aside>
          <div className="card sticky top-24 p-6">
            <p className="font-mono text-3xl font-semibold">{naira(d.priceNgn)}</p>
            <p className="mt-1 text-xs text-ink-500">One-time payment · instant download</p>
            <div className="mt-5 space-y-2">
              {owned ? (
                <>
                  <a href={`/api/store/download/${d.id}`} className="btn-gold w-full !py-3">⬇ Download</a>
                  <Link href="/library" className="btn-ghost w-full">Open my library</Link>
                </>
              ) : (
                <>
                  <AddToCart item={item} buyNow />
                  <AddToCart item={item} />
                </>
              )}
              {d.hasPreview && <a href={`/api/store/preview/${d.id}`} className="block pt-2 text-center text-sm font-semibold text-gold-600 hover:underline">Read the free preview →</a>}
            </div>
            <ul className="mt-6 space-y-2 border-t border-ink-900/[0.06] pt-5 text-xs text-ink-700">
              <li>🔒 Secure checkout with Paystack</li>
              <li>📥 Re-download any time from your library</li>
              <li>🪪 Your copy is licensed to you</li>
              <li>💬 Need it adapted to your topic? <Link href="/start" className="font-semibold text-gold-600">Ask the team</Link></li>
            </ul>
          </div>
        </aside>
      </div>
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-semibold">More in {d.field}</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{related.map((r) => <DocCard key={r.id} d={r} />)}</div>
        </section>
      )}
    </div>
  );
}
