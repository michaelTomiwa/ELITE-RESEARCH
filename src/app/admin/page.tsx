import { and, count, desc, eq, sum } from "drizzle-orm";
import { db, schema } from "@/db";
import { naira, STATUS_LABEL } from "@/lib/format";
import AdminNav from "./AdminNav";
import { requireAdmin } from "./guard";

export const dynamic = "force-dynamic";

export default async function Admin() {
  await requireAdmin();
  const d = db(), P = schema.payments, ok = eq(P.status, "success");
  const [[svc], [store], [users], [open], [pending], recent, orders] = await Promise.all([
    d.select({ v: sum(P.amountNgn) }).from(P).where(and(ok, eq(P.kind, "milestone"))),
    d.select({ v: sum(P.amountNgn), n: count() }).from(P).where(and(ok, eq(P.kind, "store"))),
    d.select({ n: count() }).from(schema.users),
    d.select({ n: count() }).from(schema.requests).where(eq(schema.requests.status, "IN_PROGRESS")),
    d.select({ n: count() }).from(schema.experts).where(eq(schema.experts.verified, false)),
    d.select().from(schema.requests).orderBy(desc(schema.requests.createdAt)).limit(12),
    d.select({ ref: P.reference, amount: P.amountNgn, at: P.createdAt, email: schema.users.email, phone: schema.users.phone })
      .from(P).leftJoin(schema.users, eq(schema.users.id, P.userId)).where(and(ok, eq(P.kind, "store"))).orderBy(desc(P.createdAt)).limit(8),
  ]);
  const services = Number(svc?.v ?? 0), storeRev = Number(store?.v ?? 0);
  const fee = Number(process.env.PLATFORM_FEE_PERCENT ?? 30) / 100;
  return (
    <div className="container-x py-12">
      <AdminNav at="/admin" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[["Service payments (escrow)", naira(services)], ["Elite share of services", naira(services * fee)], ["Store sales", `${naira(storeRev)} · ${store?.n ?? 0} orders`], ["Jobs in progress", String(open?.n ?? 0)], ["Users", String(users?.n ?? 0)]].map(([l, v]) => (
          <div key={l} className="card p-5"><p className="text-xs text-ink-500">{l}</p><p className="serif mt-1 text-2xl font-semibold">{v}</p></div>
        ))}
      </div>
      {Number(pending?.n) > 0 && <a href="/admin/team" className="mt-4 block rounded-xl border border-gold-500/40 bg-gold-100 px-4 py-3 text-sm font-semibold">{pending.n} team application{Number(pending.n) > 1 ? "s" : ""} waiting for review →</a>}
      <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <h2 className="text-2xl font-semibold">Latest requests</h2>
          <div className="card mt-4 divide-y divide-ink-900/[0.06]">
            {!recent.length && <p className="p-5 text-sm text-ink-500">No requests yet.</p>}
            {recent.map((r) => (
              <a key={r.id} href={`/dashboard/r/${r.id}`} className="flex justify-between gap-4 p-4 text-sm hover:bg-parchment-50">
                <span className="truncate"><span className="font-mono text-gold-600">{r.ref}</span> · {r.title}</span>
                <span className="shrink-0">{r.urgency === "EMERGENCY" && <span className="chip mr-2 bg-ember-600 text-white">urgent</span>}{STATUS_LABEL[r.status]} · <span className="font-mono">{naira(r.quoteNgn)}</span></span>
              </a>
            ))}
          </div>
        </section>
        <section>
          <h2 className="text-2xl font-semibold">Latest store orders</h2>
          <div className="card mt-4 divide-y divide-ink-900/[0.06]">
            {!orders.length && <p className="p-5 text-sm text-ink-500">No store orders yet.</p>}
            {orders.map((o) => (
              <div key={o.ref} className="flex justify-between gap-4 p-4 text-sm">
                <span className="min-w-0"><span className="font-mono text-gold-600">{o.ref}</span><span className="block truncate text-xs text-ink-500">{o.email ?? o.phone}</span></span>
                <span className="font-mono">{naira(o.amount)}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
