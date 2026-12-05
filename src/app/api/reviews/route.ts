import { z } from "zod";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { route, json, fail } from "@/lib/api";
import { loadRequestFor } from "@/lib/access";
import { newId } from "@/lib/ids";

// POST /api/reviews { requestId, stars, comment } — only after completion; updates the expert's rating
export const POST = route(async ({ user, req }) => {
  const b = z.object({ requestId: z.string(), stars: z.number().int().min(1).max(5), comment: z.string().max(1000).optional() }).parse(await req.json());
  const a = await loadRequestFor(user, b.requestId);
  if (!a || a.as !== "client" || a.r.status !== "COMPLETED" || !a.r.expertId) return fail("Not allowed", 403);
  await db().insert(schema.reviews).values({ id: newId(), requestId: a.r.id, expertId: a.r.expertId, stars: b.stars, comment: b.comment });
  const [ex] = await db().select().from(schema.experts).where(eq(schema.experts.id, a.r.expertId)).limit(1);
  if (ex) {
    const n = ex.reviewsCount + 1;
    await db().update(schema.experts).set({ reviewsCount: n, rating: Number(((ex.rating * ex.reviewsCount + b.stars) / n).toFixed(2)) }).where(eq(schema.experts.id, ex.id));
  }
  return json({ ok: true }, 201);
});
