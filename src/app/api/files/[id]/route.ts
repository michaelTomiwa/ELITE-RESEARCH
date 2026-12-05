import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { route, fail } from "@/lib/api";
import { loadRequestFor } from "@/lib/access";
import { signedDownloadUrl } from "@/lib/storage";

// GET /api/files/:id — only people on that job; redirects to a 2-minute signed URL
export const GET = route<{ id: string }>(async ({ user, params }) => {
  const [f] = await db().select().from(schema.files).where(eq(schema.files.id, params.id)).limit(1);
  if (!f) return fail("Not found", 404);
  const allowed = f.ownerId === user.id || user.role === "ADMIN" || (f.requestId && (await loadRequestFor(user, f.requestId)));
  if (!allowed) return fail("Not found", 404);
  return new Response(null, { status: 302, headers: { location: await signedDownloadUrl(f.path, f.name), "cache-control": "no-store" } });
});
