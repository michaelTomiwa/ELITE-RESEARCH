import { z } from "zod";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { SERVICES, TIERS } from "@/db/schema";
import { route, json } from "@/lib/api";
import { newId, requestRef } from "@/lib/ids";
import { quote, urgencyFor } from "@/lib/pricing";
import { rankExperts } from "@/lib/matcher";
import { getExperts } from "@/lib/data";
import { expertOf } from "@/lib/access";
import { logEvent } from "@/lib/events";

const Create = z.object({
  title: z.string().min(5).max(250), brief: z.string().min(20).max(8000),
  service: z.enum(SERVICES), field: z.string().max(120), level: z.string().max(40),
  deadline: z.coerce.date(), pages: z.number().int().min(0).max(600).default(0),
  tierWanted: z.enum(TIERS).nullable().optional(), expertId: z.string().optional(),
});

// GET /api/requests — clients see theirs, experts see assigned, admin sees all
export const GET = route(async ({ user }) => {
  const d = db();
  const q = d.select().from(schema.requests).orderBy(desc(schema.requests.createdAt)).limit(100);
  if (user.role === "ADMIN") return json(await q);
  if (user.role === "EXPERT") {
    const ex = await expertOf(user.id);
    return json(ex ? await d.select().from(schema.requests).where(eq(schema.requests.expertId, ex.id)).orderBy(desc(schema.requests.createdAt)) : []);
  }
  return json(await d.select().from(schema.requests).where(eq(schema.requests.clientId, user.id)).orderBy(desc(schema.requests.createdAt)));
});

// POST /api/requests — create a job, run the matcher, open the workspace with a concierge welcome
export const POST = route(async ({ user, req }) => {
  const b = Create.parse(await req.json());
  const urgency = urgencyFor(b.deadline);
  const experts = await getExperts();
  const shortlist = rankExperts(experts, { field: b.field, service: b.service, urgency, tierWanted: b.tierWanted, level: b.level }, 3);
  const chosen = experts.find((e) => e.id === b.expertId) ?? shortlist[0]?.expert;
  const tier = chosen?.tier ?? b.tierWanted ?? "MASTERS";
  const q = quote({ service: b.service, tier, deadline: b.deadline, level: b.level, pages: b.pages });
  const id = newId();

  await db().insert(schema.requests).values({
    id, ref: requestRef(), clientId: user.id, expertId: chosen?.id ?? null,
    service: b.service, field: b.field, level: b.level, title: b.title, brief: b.brief, pages: b.pages,
    deadline: b.deadline, urgency, tierWanted: b.tierWanted ?? null, quoteNgn: q.total, platformFeeNgn: q.platformFee,
    status: chosen ? "AWAITING_PAYMENT" : "MATCHING", isRescue: b.service === "RESCUE",
    matchScores: JSON.stringify(shortlist.map((m) => ({ id: m.expert.id, score: m.score, reasons: m.reasons }))),
  });

  const { milestonePlan } = await import("@/lib/pricing");
  await db().insert(schema.milestones).values(
    milestonePlan(b.service, q.total).map((m) => ({ id: newId(), requestId: id, order: m.order, title: m.title, amountNgn: m.amountNgn })),
  );

  const hello = chosen
    ? `Welcome to your Elite workspace. ${chosen.title} ${chosen.displayName} from the Elite Research Team is assigned to your project. Fund the first milestone to start; your money stays in Elite escrow until you approve each stage.`
    : "Welcome! Elite is assigning the right member of our team to your project. You'll get an SMS/email within the hour.";
  await db().insert(schema.messages).values({ id: newId(), requestId: id, isBot: true, body: hello });

  const notify = [user.id];
  if (chosen) { const [u] = await db().select().from(schema.experts).where(eq(schema.experts.id, chosen.id)).limit(1); if (u) notify.push(u.userId); }
  await logEvent(id, "REQUEST_CREATED", `New ${b.service.toLowerCase().replace("_", " ")} request: “${b.title}” · ${urgency.toLowerCase()} · quote ₦${q.total.toLocaleString()}`, notify);
  return json({ id, quote: q, shortlist: shortlist.map((m) => ({ id: m.expert.id, score: m.score })) }, 201);
});
