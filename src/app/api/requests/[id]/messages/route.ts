import { z } from "zod";
import { and, asc, eq, gt } from "drizzle-orm";
import { db, schema } from "@/db";
import { route, json, fail } from "@/lib/api";
import { loadRequestFor } from "@/lib/access";
import { newId } from "@/lib/ids";
import { sendSms } from "@/lib/notify";

// Contact details are masked so clients and experts stay on-platform (protects both and Elite's escrow)
const mask = (s: string) =>
  s.replace(/(\+?234|0)[789][01]\d{8}/g, "[phone hidden]").replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[email hidden]");

// GET /api/requests/:id/messages?after=ISO — polled every few seconds by the chat
export const GET = route<{ id: string }>(async ({ user, req, params }) => {
  const a = await loadRequestFor(user, params.id);
  if (!a) return fail("Not found", 404);
  const after = new URL(req.url).searchParams.get("after");
  const where = after ? and(eq(schema.messages.requestId, a.r.id), gt(schema.messages.createdAt, new Date(after))) : eq(schema.messages.requestId, a.r.id);
  const rows = await db().select({
    id: schema.messages.id, body: schema.messages.body, isBot: schema.messages.isBot, senderId: schema.messages.senderId,
    fileId: schema.messages.fileId, createdAt: schema.messages.createdAt, clientName: schema.users.name, senderRole: schema.users.role,
    teamTitle: schema.experts.title, teamCode: schema.experts.displayName,
  }).from(schema.messages)
    .leftJoin(schema.users, eq(schema.users.id, schema.messages.senderId))
    .leftJoin(schema.experts, eq(schema.experts.userId, schema.messages.senderId))
    .where(where).orderBy(asc(schema.messages.createdAt)).limit(200);
  // Team members appear ONLY by codename; staff identities never reach the client.
  return json(rows.map(({ clientName, teamTitle, teamCode, ...m }) => ({
    ...m,
    senderName: m.senderRole === "ADMIN" ? "Elite Support" : teamTitle ? `${teamTitle} ${teamCode} · Elite Team` : (a.as === "client" ? null : clientName ?? "Client"),
  })));
});

// POST /api/requests/:id/messages { body, fileId? }
export const POST = route<{ id: string }>(async ({ user, req, params }) => {
  const a = await loadRequestFor(user, params.id);
  if (!a) return fail("Not found", 404);
  const b = z.object({ body: z.string().min(1).max(4000), fileId: z.string().optional() }).parse(await req.json());
  const msg = { id: newId(), requestId: a.r.id, senderId: user.id, body: mask(b.body), fileId: b.fileId ?? null };
  await db().insert(schema.messages).values(msg);
  // Nudge the other party by SMS if they're the expert on an urgent job
  if (a.as === "client" && a.r.expertId && (a.r.urgency === "EMERGENCY" || a.r.urgency === "EXPRESS")) {
    const [ex] = await db().select({ phone: schema.users.phone }).from(schema.experts).innerJoin(schema.users, eq(schema.users.id, schema.experts.userId)).where(eq(schema.experts.id, a.r.expertId)).limit(1);
    if (ex?.phone) sendSms(ex.phone, `Elite ${a.r.ref}: new client message on an urgent job.`).catch(console.error);
  }
  return json(msg, 201);
});
