// Private file storage.
//  • Production: Supabase Storage (private bucket). Browsers upload and download DIRECTLY with
//    short-lived signed URLs, so big files never pass through Vercel's 4.5 MB function limit.
//  • Local development without Supabase: files go to ./.storage and the signed URLs point at
//    /api/dev-storage (HMAC-signed, disabled in production).
import { createHmac, timingSafeEqual } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

export const BUCKET = process.env.SUPABASE_BUCKET || "elite-files";
export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024; // Supabase free plan per-file cap

const useSupabase = () => !!process.env.SUPABASE_URL && !!process.env.SUPABASE_SERVICE_ROLE_KEY;
export const localStorageEnabled = () => !useSupabase() && (process.env.NODE_ENV !== "production" || process.env.STORAGE_DRIVER === "local");

let client: SupabaseClient | null = null;
function sb() {
  client ??= createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  return client.storage.from(BUCKET);
}
function assertConfigured() {
  if (!useSupabase() && !localStorageEnabled()) throw new Error("File storage is not configured: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY");
}

// ---- local driver helpers ----
const LOCAL_DIR = path.join(process.cwd(), ".storage");
const localPath = (key: string) => {
  const p = path.join(LOCAL_DIR, key);
  if (!p.startsWith(LOCAL_DIR + path.sep)) throw new Error("Bad key");
  return p;
};
const sign = (s: string) => createHmac("sha256", process.env.NEXTAUTH_SECRET ?? "dev").update(s).digest("hex");
function localUrl(op: "get" | "put", key: string, seconds: number, filename?: string) {
  const exp = Math.floor(Date.now() / 1000) + seconds;
  const q = new URLSearchParams({ op, key, exp: String(exp), ...(filename ? { name: filename } : {}) });
  q.set("sig", sign(`${op}:${key}:${exp}`));
  return `/api/dev-storage?${q}`;
}
export function verifyLocalUrl(op: string, key: string, exp: string, sig: string) {
  if (Number(exp) < Date.now() / 1000) return false;
  const a = Buffer.from(sign(`${op}:${key}:${exp}`)), b = Buffer.from(sig);
  return a.length === b.length && timingSafeEqual(a, b);
}
export async function localWrite(key: string, body: Buffer) {
  const p = localPath(key);
  await mkdir(path.dirname(p), { recursive: true });
  await writeFile(p, body);
}
export const localRead = (key: string) => readFile(localPath(key));

// ---- public API ----
export async function putObject(key: string, body: ArrayBuffer | Uint8Array, contentType: string) {
  assertConfigured();
  if (!useSupabase()) { await localWrite(key, Buffer.from(body as ArrayBuffer)); return key; }
  const { error } = await sb().upload(key, body, { contentType, upsert: true });
  if (error) throw new Error(`Upload failed: ${error.message}`);
  return key;
}

export async function getObject(key: string): Promise<Uint8Array> {
  assertConfigured();
  if (!useSupabase()) return new Uint8Array(await localRead(key));
  const { data, error } = await sb().download(key);
  if (error || !data) throw new Error(`Download failed: ${error?.message ?? "missing"}`);
  return new Uint8Array(await data.arrayBuffer());
}

/** A URL the browser can GET for `seconds`, served as an attachment named `filename`. */
export async function signedDownloadUrl(key: string, filename: string, seconds = 120) {
  assertConfigured();
  if (!useSupabase()) return localUrl("get", key, seconds, filename);
  const { data, error } = await sb().createSignedUrl(key, seconds, { download: filename });
  if (error || !data) throw new Error(`Signing failed: ${error?.message}`);
  return data.signedUrl;
}

/** A URL the browser can PUT the raw file to (valid ~2 hours on Supabase, 15 min locally). */
export async function signedUploadUrl(key: string) {
  assertConfigured();
  if (!useSupabase()) return { url: localUrl("put", key, 900), key };
  const { data, error } = await sb().createSignedUploadUrl(key);
  if (error || !data) throw new Error(`Signing failed: ${error?.message}`);
  return { url: data.signedUrl, key };
}

/** Size of an uploaded object, to confirm a direct upload really happened. */
export async function objectSize(key: string): Promise<number | null> {
  try {
    if (!useSupabase()) return (await localRead(key)).length;
    const dir = key.split("/").slice(0, -1).join("/"), name = key.split("/").pop()!;
    const { data } = await sb().list(dir, { search: name, limit: 5 });
    const f = data?.find((x) => x.name === name);
    return f ? Number((f.metadata as any)?.size ?? 0) : null;
  } catch { return null; }
}

export const safeName = (n: string) => n.replace(/[^\w.\- ]/g, "_").slice(0, 120);
