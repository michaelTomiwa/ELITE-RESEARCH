// Browser helper: upload a file straight to storage with a signed URL, then return its key.
export async function directUpload(file: File, body: { purpose: "request" | "document"; requestId?: string }) {
  const s = await fetch("/api/uploads/sign", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...body, name: file.name, size: file.size }),
  });
  const d = await s.json();
  if (!s.ok) throw new Error(d.error ?? "Could not start the upload.");
  const put = await fetch(d.url, { method: "PUT", headers: { "content-type": file.type || "application/octet-stream", "x-upsert": "false" }, body: file });
  if (!put.ok) throw new Error("Upload failed. Check your connection and try again.");
  return d.key as string;
}
