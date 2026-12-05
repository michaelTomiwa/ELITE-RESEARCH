import { db, schema } from "@/db";
import { route, json, fail } from "@/lib/api";
import { loadRequestFor } from "@/lib/access";
import { newId } from "@/lib/ids";
import { putObject } from "@/lib/storage";

// Vercel serverless functions accept request bodies up to 4.5 MB. Larger files need a
// direct-to-Storage signed upload (see README roadmap).
const MAX = 4 * 1024 * 1024;
const OK = /\.(pdf|docx?|xlsx?|csv|pptx?|txt|sav|zip|png|jpe?g)$/i;

// POST /api/files (multipart: file, requestId, kind) — stored in a PRIVATE bucket; served only via the auth route
export const POST = route(async ({ user, req }) => {
  const form = await req.formData();
  const file = form.get("file") as File | null;
  const requestId = String(form.get("requestId") ?? "");
  const kind = (String(form.get("kind") ?? "upload") as "upload" | "delivery" | "fragment");
  if (!file || file.size > MAX || !OK.test(file.name)) return fail("Upload a document under 4 MB.");
  if (requestId && !(await loadRequestFor(user, requestId))) return fail("Not found", 404);
  const id = newId();
  const safe = file.name.replace(/[^\w.\- ]/g, "_");
  const mime = file.type || "application/octet-stream";
  const key = await putObject(`${requestId || "misc"}/${id}-${safe}`, await file.arrayBuffer(), mime);
  const row = { id, requestId: requestId || null, ownerId: user.id, name: safe, path: key, sizeBytes: file.size, mime, kind };
  await db().insert(schema.files).values(row);
  return json({ id, name: safe }, 201);
});
