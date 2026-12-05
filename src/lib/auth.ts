import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { getServerSession } from "next-auth";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { newId, referralCode } from "./ids";
import { channelOf, normaliseTarget, verifyOtp } from "./otp";

type Role = (typeof schema.ROLES)[number];

async function upsertUser(opts: { email?: string; phone?: string; name?: string | null; image?: string | null; ref?: string }) {
  const where = opts.email ? eq(schema.users.email, opts.email) : eq(schema.users.phone, opts.phone!);
  const [found] = await db().select().from(schema.users).where(where).limit(1);
  if (found) return found;
  const admins = (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase());
  let referredById: string | null = null;
  if (opts.ref) {
    const [r] = await db().select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.referralCode, opts.ref)).limit(1);
    referredById = r?.id ?? null;
  }
  const user = {
    id: newId(), email: opts.email ?? null, phone: opts.phone ?? null, name: opts.name ?? null, image: opts.image ?? null,
    role: (opts.email && admins.includes(opts.email) ? "ADMIN" : "CLIENT") as Role,
    referralCode: referralCode(), referredById,
    emailVerified: opts.email ? new Date() : null, phoneVerified: opts.phone ? new Date() : null,
  };
  await db().insert(schema.users).values(user);
  return { ...user, createdAt: new Date(), institution: null, level: null };
}

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 30 },
  pages: { signIn: "/login" },
  providers: [
    ...(process.env.GOOGLE_CLIENT_ID
      ? [GoogleProvider({ clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET! })]
      : []),
    CredentialsProvider({
      id: "otp",
      name: "One-time code",
      credentials: { target: {}, code: {}, ref: {} },
      async authorize(c) {
        if (!c?.target || !c.code) return null;
        if (!(await verifyOtp(c.target, c.code))) return null;
        const t = normaliseTarget(c.target);
        const u = await upsertUser(channelOf(t) === "email" ? { email: t, ref: c.ref } : { phone: t, ref: c.ref });
        return { id: u.id, email: u.email, name: u.name, image: u.image };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      if (account?.provider === "google" && user?.email) {
        const u = await upsertUser({ email: user.email.toLowerCase(), name: user.name, image: user.image });
        token.uid = u.id;
      } else if (user) token.uid = user.id;
      if (token.uid) {
        const [u] = await db().select({ role: schema.users.role }).from(schema.users).where(eq(schema.users.id, token.uid as string)).limit(1);
        token.role = u?.role ?? "CLIENT";
      }
      return token;
    },
    async session({ session, token }) {
      (session.user as any).id = token.uid;
      (session.user as any).role = token.role;
      return session;
    },
  },
};

export interface SessionUser { id: string; role: Role; email?: string | null; name?: string | null }
export async function currentUser(): Promise<SessionUser | null> {
  try {
    const s = await getServerSession(authOptions);
    return (s?.user as SessionUser) ?? null;
  } catch { return null; }
}
