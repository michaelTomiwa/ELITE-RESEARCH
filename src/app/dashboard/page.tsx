import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq, sum } from "drizzle-orm";
import { db, hasDb, schema } from "@/db";
import { currentUser } from "@/lib/auth";
import { expertOf } from "@/lib/access";
import { naira, SERVICE_LABEL, STATUS_LABEL } from "@/lib/format";
import CopyLink from "./CopyLink";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  if (!hasDb()) return (
    <div className="container-x py-16"><div className="card p-8">
      <h1 className="text-3xl font-semibold">Demo mode</h1>
      <p className="mt-2 text-ink-700">Add <code>DATABASE_URL</code> to turn on accounts. In the meantime, preview a sample workspace:</p>
      <Link href="/dashboard/r/demo" className="btn-gold mt-5">Open sample workspace</Link>
    </div></div>
  );
  const user = await currentUser();
  if (!user) redirect("/login?next=/dashboard");
  const d = db();
  const [me] = await d.select().from(schema.users).where(eq(schema.users.id, user.id)).limit(1);
  const ex = user.role === "EXPERT" ? await expertOf(user.id) : null;
  const rows = user.role === "ADMIN"
    ? await d.select().from(schema.requests).orderBy(desc(schema.requests.createdAt)).limit(50)
    : ex ? await d.select().from(schema.requests).where(eq(schema.requests.expertId, ex.id)).orderBy(desc(schema.requests.createdAt))
    : await d.select().from(schema.requests).where(eq(schema.requests.clientId, user.id)).orderBy(desc(schema.requests.createdAt));
  const [earn] = await d.select({ total: sum(schema.referralEarnings.amountNgn) }).from(schema.referralEarnings).where(eq(schema.referralEarnings.earnerId, user.id));
  const appUrl = process.env.APP_URL ?? "";

  return (
    <div className="container-x py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">{ex ? `Team desk · ${ex.title} ${ex.displayName}` : user.role === "ADMIN" ? "Admin" : "My research"}</p><h1 className="mt-2 text-4xl font-semibold">Welcome{me?.name ? `, ${me.name.split(" ")[0]}` : ""}.</h1></div>
        <div className="flex gap-2">{user.role === "ADMIN" && <Link href="/admin" className="btn-ink">Admin console</Link>}<Link href="/start" className="btn-gold">New request</Link></div>
      </div>
      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="card divide-y divide-ink-900/[0.06]">
          {rows.length === 0 && <p className="p-8 text-center text-ink-500">No requests yet. <Link href="/start" className="font-semibold text-gold-600">Talk to the Concierge →</Link></p>}
          {rows.map((r) => (
            <Link key={r.id} href={`/dashboard/r/${r.id}`} className="flex items-center justify-between gap-4 p-5 hover:bg-parchment-50">
              <div className="min-w-0"><p className="font-mono text-xs text-gold-600">{r.ref} · {SERVICE_LABEL[r.service]}</p><p className="truncate font-semibold">{r.title}</p>
                <p className="text-xs text-ink-500">Due {r.deadline.toLocaleString()}</p></div>
              <div className="text-right"><span className="chip bg-ink-900 text-parchment-50">{STATUS_LABEL[r.status]}</span><p className="mt-1 font-mono text-sm">{naira(ex ? r.quoteNgn - r.platformFeeNgn : r.quoteNgn)}</p></div>
            </Link>
          ))}
        </div>
        <aside className="card h-fit p-6">
          <p className="eyebrow">Refer & earn</p>
          <p className="serif mt-2 text-xl font-semibold">Earn when a friend pays for the first time.</p>
          <p className="mt-1 text-sm text-ink-500">Share your link with classmates and course reps.</p>
          <CopyLink url={`${appUrl}/login?ref=${me?.referralCode}`} />
          <p className="mt-4 text-sm">Earned so far: <b className="font-mono">{naira(Number(earn?.total ?? 0))}</b></p>
        </aside>
      </div>
    </div>
  );
}
