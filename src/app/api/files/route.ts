import { z } from "zod";
import { db, schema } from "@/db";
import { route, json, fail } from "@/lib/api";
import { loadRequestFor } from "@/lib/access";
import { newId } from "@/lib/ids";
import { objectSize, safeName } from "@/lib/storage";

const Body = z.object({
  key: z.string().max(500), name: z.string().max(250), mime: z.string().max(120).default("application/octet-stream"),
  requestId: z.string().max(32), kind: z.enum(["upload", "delivery", "fragment"]).default("upload"),
});

// POST /api/files — record a file the browser already uploaded via /api/uploads/sign
export const POST = route(async ({ user, req }) => {
  const b = Body.parse(await req.json());
  if (!b.key.startsWith(`requests/${b.requestId}/`)) return fail("Bad upload key");
  const a = await loadRequestFor(user, b.requestId);
  if (!a) return fail("Not found", 404);
  const size = await objectSize(b.key);
  if (size === null) return fail("Upload not found. Please try again.", 409);
  const id = newId(), name = safeName(b.name);
  const kind = a.as === "expert" && b.kind === "upload" ? "delivery" : b.kind;
  await db().insert(schema.files).values({ id, requestId: b.requestId, ownerId: user.id, name, path: b.key, sizeBytes: size, mime: b.mime, kind });
  return json({ id, name }, 201);
});
