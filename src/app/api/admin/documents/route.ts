import { z } from "zod";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { DOC_CATEGORIES } from "@/db/schema";
import { route, json, fail } from "@/lib/api";
import { code, newId } from "@/lib/ids";
import { getObject, objectSize, putObject } from "@/lib/storage";
import { buildPreview } from "@/lib/pdf";

const Body = z.object({
  title: z.string().min(5).max(250), category: z.enum(DOC_CATEGORIES), field: z.string().min(2).max(120), level: z.string().max(40),
  year: z.number().int().min(1990).max(2100), priceNgn: z.number().int().min(0).max(5_000_000), abstract: z.string().min(20).max(4000),
  contents: z.string().max(6000).default(""), key: z.string().startsWith("documents/").max(500), fileName: z.string().max(250),
  pages: z.number().int().min(0).max(5000).optional(), previewPages: z.number().int().min(0).max(20).default(3),
  featured: z.boolean().default(false), published: z.boolean().default(true),
});

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 100);

// POST /api/admin/documents — add a document to the store (file already uploaded via /api/uploads/sign)
export const POST = route(async ({ req }) => {
  const b = Body.parse(await req.json());
  const size = await objectSize(b.key);
  if (size === null) return fail("The file upload wasn't found. Upload it again.", 409);
  const ext = (b.fileName.split(".").pop() ?? "").toUpperCase();
  const format = ext === "DOC" ? "DOCX" : ext.slice(0, 12) || "FILE";
  let slug = slugify(b.title);
  const [clash] = await db().select({ id: schema.documents.id }).from(schema.documents).where(eq(schema.documents.slug, slug)).limit(1);
  if (clash) slug = `${slug}-${code(4).toLowerCase()}`;

  let pages = b.pages ?? 0, previewPath: string | null = null;
  if (format === "PDF") {
    try {
      const site = (process.env.APP_URL ?? "eliteresearch.ng").replace(/^https?:\/\//, "");
      const p = await buildPreview(await getObject(b.key), b.previewPages || 3, b.title, `${site}/store/${slug}`);
      pages = p.pages;
      if (b.previewPages > 0) { previewPath = `previews/${slug}.pdf`; await putObject(previewPath, p.bytes, "application/pdf"); }
    } catch (e) { console.error("preview failed", e); }
  }
  const id = newId();
  await db().insert(schema.documents).values({
    id, slug, title: b.title, category: b.category, field: b.field, level: b.level, year: b.year, priceNgn: b.priceNgn,
    abstract: b.abstract, contents: b.contents, format, filePath: b.key, fileName: b.fileName, fileSize: size, pages, previewPath,
    featured: b.featured, published: b.published,
  });
  return json({ id, slug, pages, preview: !!previewPath }, 201);
}, { roles: ["ADMIN"] });
