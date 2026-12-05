import { z } from "zod";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { route, json } from "@/lib/api";

const Body = z.object({
  published: z.boolean().optional(), featured: z.boolean().optional(),
  priceNgn: z.number().int().min(0).max(5_000_000).optional(), title: z.string().min(5).max(250).optional(),
});

// PATCH /api/admin/documents/:id — publish/unpublish, feature, reprice
export const PATCH = route<{ id: string }>(async ({ req, params }) => {
  const b = Body.parse(await req.json());
  await db().update(schema.documents).set(b).where(eq(schema.documents.id, params.id));
  return json({ ok: true });
}, { roles: ["ADMIN"] });
