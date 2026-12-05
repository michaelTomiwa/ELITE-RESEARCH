import Link from "next/link";
import UrgencyClock from "@/components/UrgencyClock";
import ExpertCard from "@/components/ExpertCard";
import { getExperts } from "@/lib/data";
import { SERVICE_BASE, TIER_MULTIPLIER } from "@/lib/pricing";
import { naira } from "@/lib/format";

export const dynamic = "force-dynamic";

const STEPS = [
  { n: "01", t: "Tell the Concierge", d: "Describe the work in plain words. Our bot reads it, finds the field and service, and checks your deadline." },
  { n: "02", t: "Matched in minutes", d: "Each verified expert gets an Elite Match Score for fit, seniority, capacity and speed. You see the top three, each with a price." },
  { n: "03", t: "Fund a milestone", d: "Pay through Paystack. Elite holds the money in escrow, so the expert is paid only for work you approve." },
  { n: "04", t: "Chat, review, release", d: "Work with your expert in a private workspace with files, timeline and SMS alerts. Approve each stage to release payment." },
];

const FEATURES = [
  { k: "Urgency Clock", d: "Drag your deadline and see every tier's price and availability update live. No more haggling on WhatsApp.", tag: "Live pricing" },
  { k: "Rescue Desk", d: "Laptop stolen? File corrupted the night before submission? Upload any fragments you still have and a recovery team rebuilds the work from them.", tag: "Lost work" },
  { k: "Escrow milestones", d: "Your money is held by Elite and released one stage at a time. If a stage isn't right, you send it back for changes.", tag: "Zero risk" },
  { k: "Research Vault", d: "A licensed library of past studies, used to see how good chapters, instruments and analyses are structured.", tag: "Reference" },
  { k: "Elite Verified seal", d: "Every professor, PhD and masters expert has their credentials checked and is rated after every job.", tag: "Regulated" },
  { k: "Private workspace", d: "Chat, files and timeline in one place. Contact details are masked so every job stays protected.", tag: "Secure" },
];

export default async function Home() {
  const experts = await getExperts();
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-gold-100 blur-3xl opacity-60" />
        <div className="container-x relative grid items-center gap-12 py-16 md:grid-cols-[1.15fr_.85fr] md:py-24">
          <div className="rise">
            <p className="eyebrow flex items-center gap-2"><span className="live-dot inline-block h-2 w-2 rounded-full bg-gold-500" /> {experts.filter((e) => e.available).length} experts online now</p>
            <h1 className="mt-5 text-[44px] font-semibold leading-[1.05] md:text-[64px]">
              Your research,<br />in <em className="text-gold-600 not-italic underline decoration-gold-500/40 decoration-[6px] underline-offset-[10px]">expert hands</em><br />before the deadline.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-ink-700">
              Elite matches you with vetted professors, PhDs and masters-level researchers in minutes. You chat with your expert directly and pay only for work you approve.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/start" className="btn-gold !px-7 !py-3.5 text-base">Start with the Concierge →</Link>
              <Link href="/rescue" className="btn-ghost !px-6 !py-3.5 text-base">I lost my work</Link>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-ink-900/10 pt-6">
              {[
                [String(experts.length), "verified experts"],
                [`${(experts.reduce((a, e) => a + e.rating, 0) / Math.max(1, experts.length)).toFixed(1)}★`, "average rating"],
                [`~${[...experts].sort((a, b) => a.responseMins - b.responseMins)[Math.floor(experts.length / 2)]?.responseMins ?? 0} min`, "median first reply"],
              ].map(([v, l]) => (
                <div key={l}><dt className="serif text-2xl font-semibold">{v}</dt><dd className="text-xs text-ink-500">{l}</dd></div>
              ))}
            </dl>
          </div>
          <div className="rise" style={{ animationDelay: ".1s" }}><UrgencyClock /></div>
        </div>
      </section>

      {/* PIPELINE */}
      <section className="border-y border-ink-900/[0.06] bg-white/60 py-20">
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

      {/* EXPERTS */}
      <section className="py-20">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><p className="eyebrow">On the board</p><h2 className="mt-3 text-4xl font-semibold">Experts vetted by Elite.</h2></div>
            <Link href="/experts" className="btn-ghost">View all experts</Link>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {experts.slice(0, 6).map((e) => <ExpertCard key={e.id} e={e} />)}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="ink-grain py-20 text-parchment-50">
        <div className="container-x">
          <p className="eyebrow !text-gold-400">What other platforms don&apos;t offer</p>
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
          <h2 className="mt-3 text-4xl font-semibold">Starting prices by expert tier.</h2>
          <p className="mt-3 max-w-2xl text-ink-700">Standard lane (7+ days), BSc level. Shorter deadlines and higher levels add a clear multiplier, which the Urgency Clock shows before you commit.</p>
          <div className="card mt-10 overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead><tr className="border-b border-ink-900/10 text-left text-ink-500">
                <th className="p-4 font-medium">Service</th>
                {Object.keys(TIER_MULTIPLIER).map((t) => <th key={t} className="p-4 text-right font-medium capitalize">{t.toLowerCase()}</th>)}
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
          <p className="mt-4 text-sm text-ink-500">Turnitin plagiarism &amp; AI check: {naira(2500)} flat · Rewrites from {naira(2000)}</p>
        </div>
      </section>

      <section className="container-x">
        <div className="card flex flex-col items-center gap-5 bg-gold-100 p-10 text-center md:p-14">
          <h2 className="max-w-2xl text-3xl font-semibold md:text-4xl">Facing a deadline? Talk to the Concierge now.</h2>
          <p className="text-ink-700">It takes about 90 seconds, and you don&apos;t need an account to see your matches.</p>
          <Link href="/start" className="btn-ink !px-8 !py-3.5 text-base">Get matched →</Link>
        </div>
      </section>
    </>
  );
}
