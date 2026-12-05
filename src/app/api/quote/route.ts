import { z } from "zod";
import { NextResponse } from "next/server";
import { SERVICES, TIERS } from "@/db/schema";
import { quote } from "@/lib/pricing";

const Body = z.object({
  service: z.enum(SERVICES), tier: z.enum(TIERS), level: z.string(), deadline: z.coerce.date(), pages: z.number().int().min(0).max(600).optional(),
});

// POST /api/quote — live price used by the Urgency Clock (works without login)
export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 422 });
  return NextResponse.json(quote(parsed.data));
}
