import Link from "next/link";
import TeamCard from "@/components/TeamCard";
import { getExperts } from "@/lib/data";
import { TIER_LABEL } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Our Team · Elite Research Institute" };

const WHY = [
  ["One institute, one standard", "You are not hiring a freelancer. Every job is done by Elite's own team and checked against Elite's quality standard before it reaches you."],
  ["Codenames protect everyone", "Team members work as Prof. A, Dr. A and so on. Our staff can work without pressure from outside, and you deal with Elite, which answers for the work."],
  ["Right seniority for the job", "A professor leads where judgement matters most. Masters-level researchers and analysts handle what doesn't need it, so you never overpay."],
];

export default async function Team({ searchParams }: { searchParams: { tier?: string } }) {
  const all = await getExperts();
  const list = searchParams.tier ? all.filter((e) => e.tier === searchParams.tier) : all;
  return (
    <>
      <section className="border-b border-ink-900/[0.06] bg-white/50">
        <div className="container-x py-14">
          <p className="eyebrow">The Elite Research Team</p>
          <h1 className="mt-3 max-w-3xl text-5xl font-semibold leading-tight">One team behind every project.</h1>
          <p className="mt-4 max-w-2xl text-lg text-ink-700">Elite Research Institute does the work itself. Our professors, doctorate holders, masters-level researchers and analysts are organised into desks by field, and the Concierge sends your project to the right one.</p>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {WHY.map(([t, d]) => <div key={t}><p className="serif text-lg font-semibold">{t}</p><p className="mt-1.5 text-sm leading-relaxed text-ink-700">{d}</p></div>)}
          </div>
        </div>
      </section>
      <div className="container-x py-12">
        <div className="flex flex-wrap gap-2">
          <Link href="/team" className={!searchParams.tier ? "btn-ink !py-2" : "btn-ghost !py-2"}>Whole team</Link>
          {Object.entries(TIER_LABEL).map(([k, v]) => <Link key={k} href={`/team?tier=${k}`} className={searchParams.tier === k ? "btn-ink !py-2" : "btn-ghost !py-2"}>{v}</Link>)}
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((e) => <TeamCard key={e.id} e={e} />)}</div>
        {!list.length && <p className="card mt-8 p-8 text-center text-ink-500">No desks at this level yet.</p>}
        <div className="card mt-14 flex flex-wrap items-center justify-between gap-4 p-6">
          <div><p className="serif text-xl font-semibold">Not sure who you need?</p><p className="text-sm text-ink-500">Describe your project and the Concierge will pick the right desk and show the price before you pay.</p></div>
          <Link href="/start" className="btn-gold">Talk to the Concierge →</Link>
        </div>
      </div>
    </>
  );
}
