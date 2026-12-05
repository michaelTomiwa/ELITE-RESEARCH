import { redirect } from "next/navigation";
import { count, desc, eq, sum } from "drizzle-orm";
import { db, hasDb, schema } from "@/db";
import { currentUser } from "@/lib/auth";
import { naira, STATUS_LABEL, TIER_LABEL } from "@/lib/format";
import ExpertRow from "./ExpertRow";

export const dynamic = "force-dynamic";

export default async function Admin() {
  if (!hasDb()) redirect("/dashboard");
  const user = await currentUser();
  if (user?.role !== "ADMIN") redirect("/dashboard");
  const d = db();
  const [[rev], [users], [open], experts, recent] = await Promise.all([
    d.select({ gmv: sum(schema.payments.amountNgn) }).from(schema.payments).where(eq(schema.payments.status, "success")),
    d.select({ n: count() }).from(schema.users),
    d.select({ n: count() }).from(schema.requests).where(eq(schema.requests.status, "IN_PROGRESS")),
    d.select().from(schema.experts).orderBy(schema.experts.verified, desc(schema.experts.createdAt)),
    d.select().from(schema.requests).orderBy(desc(schema.requests.createdAt)).limit(15),
  ]);
  const gmv = Number(rev?.gmv ?? 0);
  const fee = Number(process.env.PLATFORM_FEE_PERCENT ?? 30) / 100;
  return (
    <div className="container-x py-12">
      <p className="eyebrow">Admin console</p>
      <h1 className="mt-2 text-4xl font-semibold">Elite operations</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-4">
        {[["Money in escrow & paid", naira(gmv)], ["Elite revenue (est.)", naira(gmv * fee)], ["Jobs in progress", String(open?.n ?? 0)], ["Users", String(users?.n ?? 0)]].map(([l, v]) => (
          <div key={l} className="card p-5"><p className="text-xs text-ink-500">{l}</p><p className="serif mt-1 text-2xl font-semibold">{v}</p></div>
        ))}
      </div>
      <h2 className="mt-12 text-2xl font-semibold">Experts: vetting &amp; regulation</h2>
      <div className="card mt-4 overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead><tr className="border-b text-left text-ink-500"><th className="p-3">Expert</th><th className="p-3">Tier</th><th className="p-3">Load</th><th className="p-3">Rating</th><th className="p-3">Base rate</th><th className="p-3">Status</th></tr></thead>
          <tbody>{experts.map((e) => <ExpertRow key={e.id} e={{ id: e.id, name: `${e.title} ${e.displayName}`, tier: e.tier, tierLabel: TIER_LABEL[e.tier], load: `${e.activeJobs}/${e.maxActiveJobs}`, rating: e.rating, baseRateNgn: e.baseRateNgn, verified: e.verified }} />)}</tbody>
        </table>
      </div>
      <h2 className="mt-12 text-2xl font-semibold">Latest requests</h2>
      <div className="card mt-4 divide-y divide-ink-900/[0.06]">
        {recent.map((r) => (
          <a key={r.id} href={`/dashboard/r/${r.id}`} className="flex justify-between gap-4 p-4 text-sm hover:bg-parchment-50">
            <span className="truncate"><span className="font-mono text-gold-600">{r.ref}</span> · {r.title}</span>
            <span className="shrink-0">{r.urgency === "EMERGENCY" && <span className="chip mr-2 bg-ember-600 text-white">urgent</span>}{STATUS_LABEL[r.status]} · <span className="font-mono">{naira(r.quoteNgn)}</span></span>
          </a>
        ))}
      </div>
    </div>
  );
}
