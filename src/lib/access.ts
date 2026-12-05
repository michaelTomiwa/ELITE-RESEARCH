import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import type { SessionUser } from "./auth";

export async function loadRequestFor(user: SessionUser, id: string) {
  const [r] = await db().select().from(schema.requests).where(eq(schema.requests.id, id)).limit(1);
  if (!r) return null;
  if (user.role === "ADMIN" || r.clientId === user.id) return { r, as: user.role === "ADMIN" ? "admin" : "client" } as const;
  if (r.expertId) {
    const [ex] = await db().select().from(schema.experts).where(eq(schema.experts.id, r.expertId)).limit(1);
    if (ex?.userId === user.id) return { r, as: "expert", expert: ex } as const;
  }
  return null;
}

export async function expertOf(userId: string) {
  const [ex] = await db().select().from(schema.experts).where(eq(schema.experts.userId, userId)).limit(1);
  return ex ?? null;
}
