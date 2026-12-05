import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import AdminNav from "../AdminNav";
import { requireAdmin } from "../guard";
import StoreAdmin from "./StoreAdmin";

export const dynamic = "force-dynamic";

export default async function AdminStore() {
  await requireAdmin();
  const docs = await db().select().from(schema.documents).orderBy(desc(schema.documents.createdAt));
  return (
    <div className="container-x py-12">
      <AdminNav at="/admin/store" />
      <StoreAdmin docs={docs.map((d) => ({ id: d.id, slug: d.slug, title: d.title, category: d.category, level: d.level, priceNgn: d.priceNgn, sales: d.sales, downloads: d.downloads, published: d.published, featured: d.featured, preview: !!d.previewPath, format: d.format, pages: d.pages }))} />
    </div>
  );
}
