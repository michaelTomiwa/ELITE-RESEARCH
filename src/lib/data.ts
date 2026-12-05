import { desc, eq } from "drizzle-orm";
import { db, hasDb, schema } from "@/db";
import { DEMO_EXPERTS, DEMO_VAULT, ExpertView } from "./demo";

const toView = (x: typeof schema.experts.$inferSelect): ExpertView => ({
  ...x, fields: JSON.parse(x.fields), services: JSON.parse(x.services),
  initials: x.displayName.split(" ").map((w) => w[0]).slice(0, 2).join(""),
});

export async function getExperts(): Promise<ExpertView[]> {
  if (!hasDb()) return DEMO_EXPERTS;
  const rows = await db().select().from(schema.experts).where(eq(schema.experts.verified, true)).orderBy(desc(schema.experts.rating));
  return rows.map(toView);
}

export async function getExpert(slug: string) {
  if (!hasDb()) return DEMO_EXPERTS.find((x) => x.slug === slug) ?? null;
  const [row] = await db().select().from(schema.experts).where(eq(schema.experts.slug, slug)).limit(1);
  return row ? toView(row) : null;
}

export async function getVault() {
  if (!hasDb()) return DEMO_VAULT.map((v) => ({ ...v, id: v.slug, downloads: 0 }));
  return db().select().from(schema.vaultItems).orderBy(desc(schema.vaultItems.createdAt));
}
