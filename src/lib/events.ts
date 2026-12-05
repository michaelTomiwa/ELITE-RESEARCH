import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { newId } from "./ids";
import { sendEmail, sendSms } from "./notify";

/** Log to the request timeline, notify in-app, and push email/SMS so nobody misses an update. */
export async function logEvent(requestId: string, kind: string, note: string, notifyUserIds: string[] = []) {
  await db().insert(schema.requestEvents).values({ id: newId(), requestId, kind, note });
  for (const uid of notifyUserIds) {
    await db().insert(schema.notifications).values({ id: newId(), userId: uid, title: kind.replace(/_/g, " "), body: note, link: `/dashboard/r/${requestId}` });
    const [u] = await db().select().from(schema.users).where(eq(schema.users.id, uid)).limit(1);
    const text = `${note}\n\nOpen: ${process.env.APP_URL}/dashboard/r/${requestId}`;
    if (u?.email) sendEmail(u.email, `Update: ${kind.replace(/_/g, " ").toLowerCase()}`, text).catch(console.error);
    if (u?.phone) sendSms(u.phone, `Elite: ${note}`.slice(0, 155)).catch(console.error);
  }
}
