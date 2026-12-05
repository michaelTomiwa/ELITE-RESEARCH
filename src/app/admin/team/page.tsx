import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import AdminNav from "../AdminNav";
import { requireAdmin } from "../guard";
import TeamAdmin from "./TeamAdmin";

export const dynamic = "force-dynamic";

export default async function AdminTeam() {
  await requireAdmin();
  const rows = await db().select({ e: schema.experts, name: schema.users.name, email: schema.users.email, phone: schema.users.phone })
    .from(schema.experts).leftJoin(schema.users, eq(schema.users.id, schema.experts.userId)).orderBy(schema.experts.verified, desc(schema.experts.createdAt));
  const members = rows.map(({ e, name, email, phone }) => ({
    id: e.id, title: e.title, codename: e.displayName, tier: e.tier, headline: e.headline, fields: JSON.parse(e.fields) as string[],
    realName: name ?? "", contact: email ?? phone ?? "", load: `${e.activeJobs}/${e.maxActiveJobs}`, baseRateNgn: e.baseRateNgn,
    responseMins: e.responseMins, maxActiveJobs: e.maxActiveJobs, verified: e.verified, available: e.available,
    rating: e.reviewsCount ? `★ ${e.rating.toFixed(1)} (${e.reviewsCount})` : "—",
  }));
  return <div className="container-x py-12"><AdminNav at="/admin/team" /><TeamAdmin members={members} /></div>;
}
