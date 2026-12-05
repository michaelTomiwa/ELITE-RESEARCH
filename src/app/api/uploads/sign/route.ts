import { z } from "zod";
import { route, json, fail } from "@/lib/api";
import { loadRequestFor } from "@/lib/access";
import { newId } from "@/lib/ids";
import { MAX_UPLOAD_BYTES, safeName, signedUploadUrl } from "@/lib/storage";

const OK = /\.(pdf|docx?|xlsx?|csv|pptx?|txt|sav|zip|png|jpe?g)$/i;
const Body = z.object({
  purpose: z.enum(["request", "document"]), name: z.string().min(1).max(250), size: z.number().int().min(1),
  requestId: z.string().max(32).optional(),
});

// POST /api/uploads/sign — returns a one-time URL the browser PUTs the file to directly.
//   request:  a party on the job uploading to its workspace
//   document: an admin adding a file to the store
export const POST = route(async ({ user, req }) => {
  const b = Body.parse(await req.json());
  if (b.size > MAX_UPLOAD_BYTES) return fail("Files must be under 50 MB.");
  if (!OK.test(b.name)) return fail("That file type isn't allowed. Use PDF, Word, Excel, PowerPoint, SPSS, CSV, ZIP or images.");
  const name = safeName(b.name);
  let key: string;
  if (b.purpose === "document") {
    if (user.role !== "ADMIN") return fail("Not allowed.", 403);
    key = `documents/${newId()}/${name}`;
  } else {
    if (!b.requestId || !(await loadRequestFor(user, b.requestId))) return fail("Not found", 404);
    key = `requests/${b.requestId}/${newId()}-${name}`;
  }
  return json(await signedUploadUrl(key));
});
