import Link from "next/link";
import ExpertCard from "@/components/ExpertCard";
import { getExperts } from "@/lib/data";
import { TIER_LABEL } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Experts({ searchParams }: { searchParams: { tier?: string } }) {
  const all = await getExperts();
  const list = searchParams.tier ? all.filter((e) => e.tier === searchParams.tier) : all;
  return (
    <div className="container-x py-14">
      <p className="eyebrow">The Elite board</p>
      <h1 className="mt-3 text-5xl font-semibold">Verified research experts</h1>
      <p className="mt-3 max-w-2xl text-ink-700">Elite checks every expert's credentials, sets their rates and tracks the quality of their work. The Concierge picks the best fit for you, or you can choose someone yourself.</p>
      <div className="mt-8 flex flex-wrap gap-2">
        <Link href="/experts" className={!searchParams.tier ? "btn-ink !py-2" : "btn-ghost !py-2"}>All</Link>
        {Object.entries(TIER_LABEL).map(([k, v]) => <Link key={k} href={`/experts?tier=${k}`} className={searchParams.tier === k ? "btn-ink !py-2" : "btn-ghost !py-2"}>{v}</Link>)}
      </div>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((e) => <ExpertCard key={e.id} e={e} />)}</div>
      <div className="card mt-14 flex flex-wrap items-center justify-between gap-4 p-6">
        <div><p className="serif text-xl font-semibold">Are you a professor, PhD or masters-level researcher?</p><p className="text-sm text-ink-500">Apply to join the board. We verify every application before it goes live.</p></div>
        <Link href="/experts/apply" className="btn-ink">Apply as an expert</Link>
      </div>
    </div>
  );
}
