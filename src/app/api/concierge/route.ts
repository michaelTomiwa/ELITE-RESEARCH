import { z } from "zod";
import { NextResponse } from "next/server";
import { TIERS } from "@/db/schema";
import { triage } from "@/lib/triage";
import { rankExperts } from "@/lib/matcher";
import { quote, urgencyFor } from "@/lib/pricing";
import { getExperts } from "@/lib/data";

const Body = z.object({
  text: z.string().min(10).max(4000), level: z.string(), deadline: z.coerce.date(),
  tierWanted: z.enum(TIERS).nullable().optional(), pages: z.number().int().min(0).max(600).optional(),
});

// POST /api/concierge — the mini-bot brain: triage the brief, rank experts, price each option.
export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Tell us a little more about the work." }, { status: 422 });
  const { text, level, deadline, tierWanted, pages } = parsed.data;
  const t = await triage(text);
  const urgency = urgencyFor(deadline);
  const experts = await getExperts();
  const shortlist = rankExperts(experts, { field: t.field, service: t.service, urgency, tierWanted, level }).map((m) => {
    const full = experts.find((e) => e.id === m.expert.id)!;
    return {
      score: m.score, reasons: m.reasons,
      expert: { id: full.id, slug: full.slug, title: full.title, displayName: full.displayName, tier: full.tier, headline: full.headline, rating: full.rating, reviewsCount: full.reviewsCount, responseMins: full.responseMins, initials: full.initials },
      quote: quote({ service: t.service, tier: full.tier, deadline, level, pages }),
    };
  });
  return NextResponse.json({ triage: t, urgency, shortlist });
}
