// Local-development stand-in for Supabase signed URLs. Disabled in production.
import { localRead, localStorageEnabled, localWrite, MAX_UPLOAD_BYTES, verifyLocalUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";

function check(req: Request, op: string) {
  if (!localStorageEnabled()) return null;
  const q = new URL(req.url).searchParams;
  const key = q.get("key") ?? "";
  if (q.get("op") !== op || !verifyLocalUrl(op, key, q.get("exp") ?? "0", q.get("sig") ?? "")) return null;
  return { key, name: q.get("name") ?? key.split("/").pop()! };
}

export async function GET(req: Request) {
  const c = check(req, "get");
  if (!c) return new Response("Not found", { status: 404 });
  try {
    const buf = await localRead(c.key);
    return new Response(buf, { headers: { "content-disposition": `attachment; filename="${c.name}"`, "content-type": "application/octet-stream" } });
  } catch { return new Response("Not found", { status: 404 }); }
}

export async function PUT(req: Request) {
  const c = check(req, "put");
  if (!c) return new Response("Not found", { status: 404 });
  const buf = Buffer.from(await req.arrayBuffer());
  if (buf.length > MAX_UPLOAD_BYTES) return new Response("Too large", { status: 413 });
  await localWrite(c.key, buf);
  return Response.json({ Key: c.key });
}
