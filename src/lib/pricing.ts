import type { Service, Tier, Urgency } from "@/db/schema";

// All money is whole naira. Edit these tables to change pricing site-wide.
export const SERVICE_BASE: Record<Service, number> = {
  CONSULTATION: 5_000,
  PROPOSAL: 25_000,
  DATA_ANALYSIS: 30_000,
  EDITING: 15_000,
  PLAGIARISM_CHECK: 2_500,
  RESCUE: 40_000,
  DEFENCE_COACHING: 15_000,
  PUBLICATION: 60_000,
};
export const TIER_MULTIPLIER: Record<Tier, number> = { PROFESSOR: 2.5, DOCTOR: 1.8, MASTERS: 1.2, ANALYST: 1 };
export const URGENCY_MULTIPLIER: Record<Urgency, number> = { STANDARD: 1, PRIORITY: 1.25, EXPRESS: 1.6, EMERGENCY: 2.2 };
export const LEVEL_MULTIPLIER: Record<string, number> = { OND: 0.8, HND: 0.9, BSc: 1, PGD: 1.15, MSc: 1.4, PhD: 2 };

export function urgencyFor(deadline: Date, now = new Date()): Urgency {
  const hours = (deadline.getTime() - now.getTime()) / 36e5;
  if (hours >= 168) return "STANDARD";
  if (hours >= 72) return "PRIORITY";
  if (hours >= 24) return "EXPRESS";
  return "EMERGENCY";
}

export interface QuoteInput { service: Service; tier: Tier; deadline: Date; level: string; pages?: number }
export interface Quote {
  urgency: Urgency; total: number; platformFee: number; expertPayout: number;
  breakdown: { label: string; value: string }[];
}

export function quote({ service, tier, deadline, level, pages = 0 }: QuoteInput): Quote {
  const urgency = urgencyFor(deadline);
  const base = SERVICE_BASE[service];
  const pageFactor = 1 + Math.max(0, pages - 20) / 100;
  const lvl = LEVEL_MULTIPLIER[level] ?? 1;
  const raw = base * TIER_MULTIPLIER[tier] * URGENCY_MULTIPLIER[urgency] * lvl * pageFactor;
  const total = Math.ceil(raw / 500) * 500; // round to nearest ₦500
  const feePct = Number(process.env.PLATFORM_FEE_PERCENT ?? 30) / 100;
  const platformFee = Math.round(total * feePct);
  return {
    urgency, total, platformFee, expertPayout: total - platformFee,
    breakdown: [
      { label: "Service base", value: `₦${base.toLocaleString()}` },
      { label: "Expert tier", value: `×${TIER_MULTIPLIER[tier]}` },
      { label: `Urgency (${urgency.toLowerCase()})`, value: `×${URGENCY_MULTIPLIER[urgency]}` },
      { label: `Level (${level})`, value: `×${lvl}` },
      ...(pageFactor > 1 ? [{ label: `Length (${pages} pages)`, value: `×${pageFactor.toFixed(2)}` }] : []),
    ],
  };
}

// Escrow split: the client funds work in stages, released only on approval.
export function milestonePlan(service: Service, total: number) {
  if (total < 20_000 || service === "PLAGIARISM_CHECK" || service === "CONSULTATION")
    return [{ title: "Full delivery", pct: 1 }].map((m, i) => ({ ...m, order: i + 1, amountNgn: total }));
  const plan = [
    { title: "Kick-off & outline approved", pct: 0.4 },
    { title: "Main draft delivered", pct: 0.4 },
    { title: "Final corrections & sign-off", pct: 0.2 },
  ];
  let used = 0;
  return plan.map((m, i) => {
    const amountNgn = i === plan.length - 1 ? total - used : Math.round(total * m.pct);
    used += amountNgn;
    return { ...m, order: i + 1, amountNgn };
  });
}
