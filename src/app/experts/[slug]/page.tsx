import Link from "next/link";
import { notFound } from "next/navigation";
import { getExpert } from "@/lib/data";
import { Avatar, Seal, TIER_STYLE } from "@/components/ExpertCard";
import { naira, SERVICE_LABEL, TIER_LABEL } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ExpertPage({ params }: { params: { slug: string } }) {
  const e = await getExpert(params.slug);
  if (!e) notFound();
  return (
    <div className="container-x grid gap-10 py-14 lg:grid-cols-[1fr_340px]">
      <article>
        <div className="flex items-center gap-5">
          <Avatar initials={e.initials} tier={e.tier} size={88} />
          <div>
            <h1 className="text-4xl font-semibold">{e.title} {e.displayName}</h1>
            <div className="mt-2 flex gap-2"><span className={`chip ${TIER_STYLE[e.tier]}`}>{TIER_LABEL[e.tier]}</span>{e.verified && <Seal />}</div>
          </div>
        </div>
        <p className="serif mt-8 text-xl text-ink-700">{e.headline}</p>
        <p className="mt-4 leading-relaxed text-ink-700">{e.bio}</p>
        <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[[`★ ${e.rating}`, `${e.reviewsCount} reviews`], [`${e.yearsExp} yrs`, "experience"], [String(e.publications), "publications"], [`~${e.responseMins}m`, "first reply"]].map(([v, l]) => (
            <div key={l} className="card p-4"><dt className="serif text-2xl font-semibold">{v}</dt><dd className="text-xs text-ink-500">{l}</dd></div>
          ))}
        </dl>
        <h2 className="mt-10 text-2xl font-semibold">Services</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">{e.services.map((s) => <li key={s} className="card px-4 py-3 text-sm font-medium">{SERVICE_LABEL[s]}</li>)}</ul>
        <h2 className="mt-10 text-2xl font-semibold">Fields</h2>
        <div className="mt-4 flex flex-wrap gap-2">{e.fields.map((f) => <span key={f} className="chip border border-ink-900/10 !text-sm text-ink-700">{f}</span>)}</div>
      </article>
      <aside>
        <div className="card sticky top-24 p-6">
          <p className="text-sm text-ink-500">Starting from</p>
          <p className="serif text-4xl font-semibold">{naira(e.baseRateNgn)}</p>
          <p className="mt-1 text-xs text-ink-500">Final price depends on your deadline and level. You'll see it before you pay.</p>
          <p className="mt-4 text-sm"><span className={`mr-2 inline-block h-2 w-2 rounded-full ${e.activeJobs < e.maxActiveJobs ? "bg-emerald-600" : "bg-ember-600"}`} />{e.activeJobs < e.maxActiveJobs ? `Taking new work (${e.maxActiveJobs - e.activeJobs} slots open)` : "Fully booked"}</p>
          <Link href="/start" className="btn-gold mt-5 w-full">Request {e.title} {e.displayName.split(" ")[0]}</Link>
        </div>
      </aside>
    </div>
  );
}
