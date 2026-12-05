import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { route, fail } from "@/lib/api";
import { loadRequestFor } from "@/lib/access";
import { getObject } from "@/lib/storage";

// GET /api/files/:id — streams a file only to people on that job
export const GET = route<{ id: string }>(async ({ user, params }) => {
  const [f] = await db().select().from(schema.files).where(eq(schema.files.id, params.id)).limit(1);
  if (!f) return fail("Not found", 404);
  const allowed = f.ownerId === user.id || user.role === "ADMIN" || (f.requestId && (await loadRequestFor(user, f.requestId)));
  if (!allowed) return fail("Not found", 404);
  const buf = await getObject(f.path);
  return new Response(buf, { headers: { "content-type": f.mime, "content-disposition": `attachment; filename="${f.name}"` } });
});
