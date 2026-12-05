import { and, desc, eq, gt, isNull } from "drizzle-orm";
import { db, schema } from "@/db";
import { hash, newId, otp6 } from "./ids";
import { normalisePhone, sendEmail, sendSms } from "./notify";

const TTL_MIN = 10, MAX_ATTEMPTS = 5, RESEND_SECONDS = 60;

export const channelOf = (target: string) => (target.includes("@") ? "email" : "sms") as "email" | "sms";
export const normaliseTarget = (t: string) => (t.includes("@") ? t.trim().toLowerCase() : normalisePhone(t));

export async function issueOtp(rawTarget: string) {
  const target = normaliseTarget(rawTarget);
  const channel = channelOf(target);
  const [last] = await db().select().from(schema.otpCodes)
    .where(eq(schema.otpCodes.target, target)).orderBy(desc(schema.otpCodes.createdAt)).limit(1);
  if (last && Date.now() - last.createdAt.getTime() < RESEND_SECONDS * 1000)
    return { ok: false as const, error: "Please wait a minute before requesting another code." };

  const code = otp6();
  await db().insert(schema.otpCodes).values({
    id: newId(), target, channel, codeHash: hash(code), expiresAt: new Date(Date.now() + TTL_MIN * 60_000),
  });
  const msg = `Your Elite Research Institute code is ${code}. It expires in ${TTL_MIN} minutes. Never share it.`;
  if (channel === "email") await sendEmail(target, `Your sign-in code: ${code}`, msg);
  else await sendSms(target, msg);
  return { ok: true as const, channel };
}

export async function verifyOtp(rawTarget: string, code: string) {
  const target = normaliseTarget(rawTarget);
  const [row] = await db().select().from(schema.otpCodes)
    .where(and(eq(schema.otpCodes.target, target), isNull(schema.otpCodes.consumedAt), gt(schema.otpCodes.expiresAt, new Date())))
    .orderBy(desc(schema.otpCodes.createdAt)).limit(1);
  if (!row || row.attempts >= MAX_ATTEMPTS) return false;
  if (row.codeHash !== hash(code.trim())) {
    await db().update(schema.otpCodes).set({ attempts: row.attempts + 1 }).where(eq(schema.otpCodes.id, row.id));
    return false;
  }
  await db().update(schema.otpCodes).set({ consumedAt: new Date() }).where(eq(schema.otpCodes.id, row.id));
  return true;
}
