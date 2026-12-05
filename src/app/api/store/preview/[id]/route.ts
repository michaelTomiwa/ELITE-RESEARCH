import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { route, fail } from "@/lib/api";
import { signedDownloadUrl } from "@/lib/storage";

// GET /api/store/preview/:id — free preview (first pages, marked PREVIEW). No sign-in needed.
export const GET = route<{ id: string }>(async ({ params }) => {
  const [doc] = await db().select().from(schema.documents).where(and(eq(schema.documents.id, params.id), eq(schema.documents.published, true))).limit(1);
  if (!doc?.previewPath) return fail("No preview for this document.", 404);
  const url = await signedDownloadUrl(doc.previewPath, `PREVIEW-${doc.fileName.replace(/\.\w+$/, "")}.pdf`, 300);
  return new Response(null, { status: 302, headers: { location: url } });
}, { public: true });
