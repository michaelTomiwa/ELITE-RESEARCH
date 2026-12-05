import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db, hasDb, schema } from "@/db";
import { currentUser } from "@/lib/auth";
import { Cover } from "@/components/DocCard";
import { CATEGORY_LABEL } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "My library · Elite Research Institute" };

export default async function Library({ searchParams }: { searchParams: { paid?: string } }) {
  if (!hasDb()) return <div className="container-x py-16"><div className="card p-8"><h1 className="text-3xl font-semibold">My library</h1><p className="mt-2 text-ink-700">The library opens once the database is connected.</p></div></div>;
  const user = await currentUser();
  if (!user) redirect("/login?next=/library");
  const rows = await db().select({
    id: schema.documents.id, slug: schema.documents.slug, title: schema.documents.title, category: schema.documents.category,
    level: schema.documents.level, field: schema.documents.field, format: schema.documents.format, pages: schema.documents.pages,
    boughtAt: schema.documentAccess.createdAt,
  }).from(schema.documentAccess).innerJoin(schema.documents, eq(schema.documents.id, schema.documentAccess.documentId))
    .where(eq(schema.documentAccess.userId, user.id)).orderBy(desc(schema.documentAccess.createdAt));
  return (
    <div className="container-x py-12">
      {searchParams.paid && <p className="mb-6 rounded-xl border border-emerald-600/30 bg-emerald-100 px-4 py-3 text-sm text-emerald-600">✓ Payment confirmed. Your new documents are below, and a receipt is on its way.</p>}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">My library</p><h1 className="mt-2 text-4xl font-semibold">Your documents</h1></div>
        <Link href="/store" className="btn-ghost">Browse the store</Link>
      </div>
      {!rows.length ? (
        <div className="card mt-8 p-10 text-center"><p className="text-ink-500">Documents you buy appear here, ready to download any time.</p><Link href="/store" className="btn-gold mt-5">Go to the store →</Link></div>
      ) : (
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((d) => (
            <li key={d.id} className="card flex gap-4 p-4">
              <div className="w-24 shrink-0"><Cover d={d} /></div>
              <div className="flex min-w-0 flex-1 flex-col">
                <Link href={`/store/${d.slug}`} className="line-clamp-2 font-semibold leading-snug hover:text-gold-600">{d.title}</Link>
                <p className="mt-1 text-xs text-ink-500">{CATEGORY_LABEL[d.category]} · {d.format}{d.pages ? ` · ${d.pages} pp` : ""}</p>
                <p className="text-xs text-ink-500">Bought {d.boughtAt.toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}</p>
                <a href={`/api/store/download/${d.id}`} className="btn-gold mt-auto !py-2 !text-xs">⬇ Download</a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
