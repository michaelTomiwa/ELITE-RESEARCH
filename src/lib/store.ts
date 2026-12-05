import { and, desc, asc, eq, ilike, or, inArray } from "drizzle-orm";
import { db, hasDb, schema } from "@/db";
import type { DocCategory } from "@/db/schema";
import { DEMO_DOCS } from "./demo";

export { CATEGORY_LABEL, CATEGORY_ICON, LEVEL_ORDER, fileSizeLabel } from "./storeLabels";

export type StoreDoc = Omit<typeof schema.documents.$inferSelect, "filePath" | "previewPath"> & { hasPreview: boolean };

const strip = (d: typeof schema.documents.$inferSelect): StoreDoc => {
  const { filePath, previewPath, ...rest } = d;
  return { ...rest, hasPreview: !!previewPath };
};

const demoDocs = (): StoreDoc[] => DEMO_DOCS.map((d, i) => ({
  ...d, id: d.slug, contents: d.contents.join("\n"), pages: 40 + i * 9, format: "PDF", fileName: `${d.slug}.pdf`, fileSize: 0,
  published: true, featured: !!d.featured, sales: 0, downloads: 0, createdAt: new Date(2026, 0, 1 + i), hasPreview: false,
}));

export interface StoreQuery { q?: string; category?: string; level?: string; field?: string; sort?: string }

export async function listDocuments(f: StoreQuery = {}): Promise<StoreDoc[]> {
  if (!hasDb()) {
    let rows = demoDocs();
    if (f.q) { const q = f.q.toLowerCase(); rows = rows.filter((d) => `${d.title} ${d.abstract} ${d.field}`.toLowerCase().includes(q)); }
    if (f.category) rows = rows.filter((d) => d.category === f.category);
    if (f.level) rows = rows.filter((d) => d.level === f.level);
    if (f.field) rows = rows.filter((d) => d.field === f.field);
    if (f.sort === "price_asc") rows.sort((a, b) => a.priceNgn - b.priceNgn);
    if (f.sort === "price_desc") rows.sort((a, b) => b.priceNgn - a.priceNgn);
    return rows;
  }
  const t = schema.documents;
  const where = and(
    eq(t.published, true),
    f.q ? or(ilike(t.title, `%${f.q}%`), ilike(t.abstract, `%${f.q}%`), ilike(t.field, `%${f.q}%`)) : undefined,
    f.category ? eq(t.category, f.category as DocCategory) : undefined,
    f.level ? eq(t.level, f.level) : undefined,
    f.field ? eq(t.field, f.field) : undefined,
  );
  const order = f.sort === "price_asc" ? asc(t.priceNgn) : f.sort === "price_desc" ? desc(t.priceNgn)
    : f.sort === "popular" ? desc(t.sales) : desc(t.createdAt);
  return (await db().select().from(t).where(where).orderBy(order).limit(120)).map(strip);
}

export async function featuredDocuments(n = 4) {
  if (!hasDb()) return demoDocs().filter((d) => d.featured).slice(0, n);
  const t = schema.documents;
  return (await db().select().from(t).where(and(eq(t.published, true), eq(t.featured, true))).orderBy(desc(t.sales)).limit(n)).map(strip);
}

export async function getDocument(slug: string) {
  if (!hasDb()) return demoDocs().find((d) => d.slug === slug) ?? null;
  const [d] = await db().select().from(schema.documents).where(and(eq(schema.documents.slug, slug), eq(schema.documents.published, true))).limit(1);
  return d ? strip(d) : null;
}

export async function documentsByIds(ids: string[]) {
  if (!ids.length) return [];
  if (!hasDb()) return demoDocs().filter((d) => ids.includes(d.id));
  return (await db().select().from(schema.documents).where(and(inArray(schema.documents.id, ids), eq(schema.documents.published, true)))).map(strip);
}

export async function ownedIds(userId: string) {
  if (!hasDb()) return new Set<string>();
  const rows = await db().select({ id: schema.documentAccess.documentId }).from(schema.documentAccess).where(eq(schema.documentAccess.userId, userId));
  return new Set(rows.map((r) => r.id));
}

export async function storeFacets() {
  if (!hasDb()) {
    const d = demoDocs();
    return { fields: Array.from(new Set(d.map((x) => x.field))).sort(), levels: Array.from(new Set(d.map((x) => x.level))) };
  }
  const t = schema.documents;
  const fields = await db().selectDistinct({ v: t.field }).from(t).where(eq(t.published, true));
  const levels = await db().selectDistinct({ v: t.level }).from(t).where(eq(t.published, true));
  return { fields: fields.map((x) => x.v).sort(), levels: levels.map((x) => x.v) };
}

