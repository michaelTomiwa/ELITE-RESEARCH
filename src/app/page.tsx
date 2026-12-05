import Link from "next/link";
import UrgencyClock from "@/components/UrgencyClock";
import TeamCard from "@/components/TeamCard";
import DocCard from "@/components/DocCard";
import { getExperts } from "@/lib/data";
import { featuredDocuments } from "@/lib/store";
import { CATEGORY_ICON, CATEGORY_LABEL, DOC_CATEGORIES } from "@/lib/storeLabels";
import { SERVICE_BASE, TIER_MULTIPLIER } from "@/lib/pricing";
import { naira } from "@/lib/format";

export const dynamic = "force-dynamic";

const STEPS = [
  { n: "01", t: "Tell the Concierge", d: "Describe the work in plain words. The Concierge works out the field and service and checks your deadline." },
  { n: "02", t: "Get the right desk", d: "Elite routes your project to the team desk with the right field and seniority, and shows a fixed price before you commit." },
  { n: "03", t: "Fund a stage", d: "Pay through Paystack. Elite holds the money in escrow, and each stage is released only when you approve it." },
  { n: "04", t: "Chat, review, approve", d: "Work with the Elite team in a private workspace with files, a deadline clock and SMS alerts at every step." },
];

const FEATURES = [
  { k: "Urgency Clock", d: "Drag your deadline and watch the price for every level update live. No haggling on WhatsApp.", tag: "Live pricing" },
  { k: "Rescue Desk", d: "Laptop stolen? File corrupted the night before submission? Send whatever fragments you still have and the team rebuilds the work.", tag: "Lost work" },
  { k: "Escrow stages", d: "Your money is held by Elite and released one stage at a time. If a stage isn't right, send it back for changes.", tag: "Zero risk" },
  { k: "Document Store", d: "Projects, templates, guides, datasets and past questions, ready to download the moment you pay.", tag: "Instant" },
  { k: "One accountable team", d: "No marketplace of strangers. Every job is done and checked by the Elite Research Team, under Elite's name.", tag: "In-house" },
  { k: "Private workspace", d: "Chat, files and timeline in one place. Phone numbers and emails are masked automatically.", tag: "Secure" },
];

export default async function Home() {
  const [team, docs] = await Promise.all([getExperts(), featuredDocuments(4)]);
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-gold-100 blur-3xl opacity-60" />
        <div className="container-x relative grid items-center gap-12 py-16 md:grid-cols-[1.15fr_.85fr] md:py-24">
          <div className="rise">
            <p className="eyebrow flex items-center gap-2"><span className="live-dot inline-block h-2 w-2 rounded-full bg-gold-500" /> Elite Research Institute · Rescue Desk open 24/7</p>
            <h1 className="mt-5 text-[42px] font-semibold leading-[1.05] md:text-[62px]">
              Your research,<br />in <em className="text-gold-600 not-italic underline decoration-gold-500/40 decoration-[6px] underline-offset-[10px]">Elite hands</em><br />before the deadline.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-ink-700">
              Projects, data analysis, corrections and lost-work rescue, all done by the Elite Research Team of professors, doctorate holders and analysts. Or download ready-made materials from our store today.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/start" className="btn-gold !px-7 !py-3.5 text-base">Get help with my project →</Link>
              <Link href="/store" className="btn-ghost !px-6 !py-3.5 text-base">Browse the Document Store</Link>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-ink-900/10 pt-6">
              {[["4 levels", "Professor to analyst"], ["24/7", "Rescue Desk"], ["100%", "escrow-protected"]].map(([v, l]) => (
                <div key={l}><dt className="serif text-2xl font-semibold">{v}</dt><dd className="text-xs text-ink-500">{l}</dd></div>
              ))}
            </dl>
          </div>
          <div className="rise" style={{ animationDelay: ".1s" }}><UrgencyClock /></div>
        </div>
      </section>

      {/* TWO DOORS */}
      <section className="container-x grid gap-5 md:grid-cols-2">
        <Link href="/start" className="card group relative overflow-hidden p-8 transition hover:-translate-y-0.5">
          <p className="eyebrow">Done for you</p>
          <h2 className="mt-3 text-3xl font-semibold">Hand it to the Elite team</h2>
          <p className="mt-2 max-w-md text-ink-700">Proposals, Chapter Four analysis, supervisor corrections, defence coaching and publication support, with a fixed price and escrow stages.</p>
          <span className="mt-6 inline-flex font-semibold text-gold-600 group-hover:underline">Start with the Concierge →</span>
        </Link>
        <Link href="/store" className="card group relative overflow-hidden bg-ink-900 p-8 text-parchment-50 transition hover:-translate-y-0.5">
          <p className="eyebrow !text-gold-400">Do it yourself, faster</p>
          <h2 className="mt-3 text-3xl font-semibold">Download a head start</h2>
          <p className="mt-2 max-w-md text-ink-300">Complete projects to learn from, Chapter Three templates, SPSS guides, datasets and past questions, ready the moment you pay.</p>
          <span className="mt-6 inline-flex font-semibold text-gold-400 group-hover:underline">Open the Document Store →</span>
        </Link>
      </section>

      {/* PIPELINE */}
      <section className="mt-20 border-y border-ink-900/[0.06] bg-white/60 py-20">
        <div className="container-x">
          <p className="eyebrow">How it works</p>
          <h2 className="mt-3 max-w-2xl text-4xl font-semibold">From brief to approved work in four steps.</h2>
          <ol className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-ink-900/[0.07] bg-ink-900/[0.07] md:grid-cols-4">
            {STEPS.map((s) => (
              <li key={s.n} className="bg-parchment-50 p-6">
                <span className="font-mono text-sm text-gold-600">{s.n}</span>
                <h3 className="mt-6 text-xl font-semibold">{s.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-700">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* STORE SHELF */}
      <section className="py-20">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><p className="eyebrow">Document Store</p><h2 className="mt-3 text-4xl font-semibold">Popular right now.</h2></div>
            <Link href="/store" className="btn-ghost">See all documents</Link>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {DOC_CATEGORIES.map((c) => <Link key={c} href={`/store?category=${c}`} className="chip border border-ink-900/10 bg-white !px-3.5 !py-2 !text-[13px] text-ink-700 hover:border-gold-500">{CATEGORY_ICON[c]} {CATEGORY_LABEL[c]}</Link>)}
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{docs.map((d) => <DocCard key={d.id} d={d} />)}</div>
        </div>
      </section>

      {/* TEAM */}
      <section className="pb-20">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><p className="eyebrow">The Elite Research Team</p><h2 className="mt-3 text-4xl font-semibold">One institute. Every level of expertise.</h2>
              <p className="mt-2 max-w-2xl text-ink-700">Our team works in desks by field and seniority, under Elite codenames. You deal with Elite, and Elite answers for every job.</p></div>
            <Link href="/team" className="btn-ghost">Meet the team</Link>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{team.slice(0, 6).map((e) => <TeamCard key={e.id} e={e} />)}</div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="ink-grain py-20 text-parchment-50">
        <div className="container-x">
          <p className="eyebrow !text-gold-400">Why students choose Elite</p>
          <h2 className="mt-3 max-w-2xl text-4xl font-semibold">Built for the night before submission.</h2>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.k} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                <span className="chip bg-gold-500/15 text-gold-400">{f.tag}</span>
                <h3 className="mt-4 text-xl font-semibold">{f.k}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-300">{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="py-20">
        <div className="container-x">
          <p className="eyebrow">Transparent pricing</p>
          <h2 className="mt-3 text-4xl font-semibold">Starting prices by team level.</h2>
          <p className="mt-3 max-w-2xl text-ink-700">Standard lane (7+ days), BSc level. Shorter deadlines and higher levels add a clear multiplier, which the Urgency Clock shows before you commit.</p>
          <div className="card mt-10 overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead><tr className="border-b border-ink-900/10 text-left text-ink-500">
                <th className="p-4 font-medium">Service</th>
                {["Professor", "Doctorate", "Masters", "Analyst"].map((t) => <th key={t} className="p-4 text-right font-medium">{t}</th>)}
              </tr></thead>
              <tbody>
                {(["CONSULTATION", "PROPOSAL", "DATA_ANALYSIS", "EDITING", "DEFENCE_COACHING", "PUBLICATION"] as const).map((s) => (
                  <tr key={s} className="border-b border-ink-900/[0.05] last:border-0">
                    <td className="p-4 font-medium capitalize">{s.toLowerCase().replace("_", " ")}</td>
                    {Object.values(TIER_MULTIPLIER).map((m, i) => <td key={i} className="p-4 text-right font-mono tabular-nums">{naira(Math.ceil((SERVICE_BASE[s] * m) / 500) * 500)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-ink-500">Plagiarism &amp; AI check: {naira(2500)} flat · Store documents from {naira(1500)}</p>
        </div>
      </section>

      <section className="container-x">
        <div className="card flex flex-col items-center gap-5 bg-gold-100 p-10 text-center md:p-14">
          <h2 className="max-w-2xl text-3xl font-semibold md:text-4xl">Facing a deadline? Talk to the Concierge now.</h2>
          <p className="text-ink-700">It takes about 90 seconds, and you don&apos;t need an account to see the price.</p>
          <div className="flex flex-wrap justify-center gap-3"><Link href="/start" className="btn-ink !px-8 !py-3.5 text-base">Get help now →</Link><Link href="/rescue" className="btn-ghost !px-6 !py-3.5 text-base">I lost my work</Link></div>
        </div>
      </section>
    </>
  );
}
