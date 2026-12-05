// Private file storage on Supabase Storage. Vercel's disk is temporary, so nothing is kept locally.
// The bucket is private: files are only ever served through /api/files/:id after an access check.
import { createClient, SupabaseClient } from "@supabase/supabase-js";

export const BUCKET = process.env.SUPABASE_BUCKET || "elite-files";
let client: SupabaseClient | null = null;

function sb() {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set for file storage");
  if (!client) client = createClient(url, key, { auth: { persistSession: false } });
  return client;
}

export async function putObject(key: string, body: ArrayBuffer, contentType: string) {
  const { error } = await sb().storage.from(BUCKET).upload(key, body, { contentType, upsert: false });
  if (error) throw new Error(`Upload failed: ${error.message}`);
  return key;
}

export async function getObject(key: string) {
  const { data, error } = await sb().storage.from(BUCKET).download(key);
  if (error || !data) throw new Error(`Download failed: ${error?.message ?? "missing"}`);
  return data.arrayBuffer();
}
