import Link from "next/link";
import { notFound } from "next/navigation";
import { getExpert } from "@/lib/data";
import { Avatar, Rating, Seal, TIER_STYLE, replyLabel } from "@/components/TeamCard";
import { naira, SERVICE_LABEL, TIER_LABEL } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function TeamMember({ params }: { params: { slug: string } }) {
  const e = await getExpert(params.slug);
  if (!e) notFound();
  const open = e.available && e.activeJobs < e.maxActiveJobs;
  return (
    <div className="container-x grid gap-10 py-14 lg:grid-cols-[1fr_340px]">
      <article>
        <Link href="/team" className="text-sm text-ink-500 hover:text-ink-900">← The Elite Research Team</Link>
        <div className="mt-6 flex items-center gap-5">
          <Avatar initials={e.initials} tier={e.tier} title={e.title} size={88} />
          <div>
            <h1 className="text-4xl font-semibold">{e.title} {e.displayName}</h1>
            <div className="mt-2 flex gap-2"><span className={`chip ${TIER_STYLE[e.tier]}`}>{TIER_LABEL[e.tier]}</span><Seal /></div>
          </div>
        </div>
        <p className="serif mt-8 text-xl text-ink-900">{e.headline}</p>
        <p className="mt-3 leading-relaxed text-ink-700">{e.bio}</p>
        <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="card p-4"><dt className="serif text-2xl font-semibold">~{replyLabel(e.responseMins)}</dt><dd className="text-xs text-ink-500">target first reply</dd></div>
          <div className="card p-4"><dt className="serif text-2xl font-semibold">{TIER_LABEL[e.tier]}</dt><dd className="text-xs text-ink-500">seniority</dd></div>
          <div className="card p-4"><dt className="serif text-2xl font-semibold"><Rating rating={e.rating} count={e.reviewsCount} /></dt><dd className="text-xs text-ink-500">client reviews</dd></div>
        </dl>
        <h2 className="mt-10 text-2xl font-semibold">What this desk handles</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">{e.services.map((s) => <li key={s} className="card px-4 py-3 text-sm font-medium">{SERVICE_LABEL[s]}</li>)}</ul>
        <h2 className="mt-10 text-2xl font-semibold">Fields</h2>
        <div className="mt-4 flex flex-wrap gap-2">{e.fields.map((f) => <span key={f} className="chip border border-ink-900/10 !text-sm text-ink-700">{f}</span>)}</div>
        <p className="mt-10 rounded-xl border border-gold-500/30 bg-gold-100/50 p-4 text-sm text-ink-700">
          <b>Why a codename?</b> Elite&apos;s team members work under codenames. You get the same people and the same accountability, because Elite stands behind every job and every naira stays in escrow until you approve.
        </p>
      </article>
      <aside>
        <div className="card sticky top-24 p-6">
          <p className="text-sm text-ink-500">Starting from</p>
          <p className="serif text-4xl font-semibold">{naira(e.baseRateNgn)}</p>
          <p className="mt-1 text-xs text-ink-500">The final price depends on your deadline and level. You see it before you pay.</p>
          <p className="mt-4 text-sm"><span className={`mr-2 inline-block h-2 w-2 rounded-full ${open ? "bg-emerald-600" : "bg-ember-600"}`} />{open ? "Taking new work" : "Fully booked right now"}</p>
          <Link href="/start" className="btn-gold mt-5 w-full">Start a request</Link>
          <p className="mt-3 text-center text-xs text-ink-500">The Concierge can route your project to {e.title} {e.displayName}.</p>
        </div>
      </aside>
    </div>
  );
}
