import { and, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { route, fail } from "@/lib/api";
import { getObject, putObject, signedDownloadUrl } from "@/lib/storage";
import { stampLicence } from "@/lib/pdf";

const redirect = (url: string) => new Response(null, { status: 302, headers: { location: url, "cache-control": "no-store" } });

// GET /api/store/download/:id — buyers (and admins) only. PDFs are stamped with the buyer's
// licence line on first download; the stamped copy is cached and served by signed URL after that.
export const GET = route<{ id: string }>(async ({ user, params }) => {
  const d = db();
  const [doc] = await d.select().from(schema.documents).where(eq(schema.documents.id, params.id)).limit(1);
  if (!doc) return fail("Not found", 404);
  const [access] = await d.select().from(schema.documentAccess)
    .where(and(eq(schema.documentAccess.userId, user.id), eq(schema.documentAccess.documentId, doc.id))).limit(1);
  if (!access && user.role !== "ADMIN") return fail("Buy this document to download it.", 403);
  await d.update(schema.documents).set({ downloads: sql`${schema.documents.downloads} + 1` }).where(eq(schema.documents.id, doc.id));

  if (!access || doc.format !== "PDF") return redirect(await signedDownloadUrl(doc.filePath, doc.fileName));
  if (!access.licensedPath) {
    const [[u], [pay]] = await Promise.all([
      d.select().from(schema.users).where(eq(schema.users.id, user.id)).limit(1),
      access.paymentId ? d.select({ ref: schema.payments.reference }).from(schema.payments).where(eq(schema.payments.id, access.paymentId)).limit(1) : Promise.resolve([]),
    ]);
    const buyer = [u?.name, u?.email ?? u?.phone].filter(Boolean).join(" · ") || "Elite customer";
    try {
      const stamped = await stampLicence(await getObject(doc.filePath), { buyer, ref: pay?.ref ?? access.id.slice(0, 10), date: access.createdAt });
      const key = `licensed/${user.id}/${doc.id}.pdf`;
      await putObject(key, stamped, "application/pdf");
      await d.update(schema.documentAccess).set({ licensedPath: key }).where(eq(schema.documentAccess.id, access.id));
      access.licensedPath = key;
    } catch (e) {
      console.error("stamp failed, serving original", e);
      return redirect(await signedDownloadUrl(doc.filePath, doc.fileName));
    }
  }
  return redirect(await signedDownloadUrl(access.licensedPath, doc.fileName));
});
