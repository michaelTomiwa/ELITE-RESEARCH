import { getVault } from "@/lib/data";
import { naira } from "@/lib/format";
import BuyButton from "./BuyButton";

export const dynamic = "force-dynamic";

export default async function Vault() {
  const items = await getVault();
  return (
    <div className="container-x py-14">
      <p className="eyebrow">Research Vault</p>
      <h1 className="mt-3 text-5xl font-semibold">Learn from studies that passed.</h1>
      <p className="mt-3 max-w-2xl text-ink-700">A licensed reference library of completed studies. Use them to see how strong chapters, instruments and analyses are built, then write your own. Every copy is watermarked to the buyer.</p>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {items.map((v) => (
          <article key={v.id} className="card flex flex-col p-6">
            <div className="flex gap-2 text-[11px]"><span className="chip bg-parchment-200 text-ink-700">{v.field}</span><span className="chip bg-ink-900 text-gold-400">{v.level}</span><span className="chip border border-ink-900/10 text-ink-500">{v.year} · {v.pages} pp</span></div>
            <h2 className="mt-4 text-xl font-semibold leading-snug">{v.title}</h2>
            <p className="mt-2 flex-1 text-sm text-ink-700">{v.abstract}</p>
            <div className="mt-5 flex items-center justify-between"><span className="font-mono text-lg font-semibold">{naira(v.priceNgn)}</span><BuyButton id={v.id} /></div>
          </article>
        ))}
      </div>
    </div>
  );
}
