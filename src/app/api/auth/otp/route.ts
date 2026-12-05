import { z } from "zod";
import { route, json, fail } from "@/lib/api";
import { issueOtp } from "@/lib/otp";

const Body = z.object({ target: z.string().min(5).max(190) });

// POST /api/auth/otp  { target: "you@mail.com" | "08012345678" }
export const POST = route(async ({ req }) => {
  const { target } = Body.parse(await req.json());
  const r = await issueOtp(target);
  return r.ok ? json({ sent: true, channel: r.channel }) : fail(r.error, 429);
}, { public: true });
