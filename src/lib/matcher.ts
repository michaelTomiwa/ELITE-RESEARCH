import type { Service, Tier, Urgency } from "@/db/schema";

export interface ExpertLite {
  id: string; slug: string; displayName: string; title: string; tier: Tier;
  fields: string[]; services: Service[]; rating: number; reviewsCount: number;
  activeJobs: number; maxActiveJobs: number; available: boolean; verified: boolean; responseMins: number;
}
export interface MatchInput { field: string; service: Service; urgency: Urgency; tierWanted?: Tier | null; level: string }
export interface Match { expert: ExpertLite; score: number; reasons: string[] }

const TIER_RANK: Record<Tier, number> = { ANALYST: 1, MASTERS: 2, DOCTOR: 3, PROFESSOR: 4 };
// What tier a job "naturally" needs by student level
const LEVEL_TIER: Record<string, Tier> = { OND: "ANALYST", HND: "MASTERS", BSc: "MASTERS", PGD: "DOCTOR", MSc: "DOCTOR", PhD: "PROFESSOR" };

/**
 * Elite Match Score (0–100)
 *  40 field fit · 20 service fit · 15 tier fit · 10 capacity · 10 reputation · 5 speed-vs-urgency
 */
export function rankExperts(experts: ExpertLite[], job: MatchInput, take = 3): Match[] {
  const needTier = job.tierWanted ?? LEVEL_TIER[job.level] ?? "MASTERS";
  return experts
    .filter((e) => e.available && e.verified && e.activeJobs < e.maxActiveJobs)
    .map((e) => {
      const reasons: string[] = [];
      let s = 0;
      if (e.fields.includes(job.field)) { s += 40; reasons.push(`Specialist in ${job.field}`); }
      else if (e.fields.some((f) => f.split(" ")[0] === job.field.split(" ")[0])) { s += 20; reasons.push("Related field"); }
      if (e.services.includes(job.service)) { s += 20; reasons.push("Offers this service"); }
      const gap = TIER_RANK[e.tier] - TIER_RANK[needTier];
      if (job.tierWanted && e.tier === job.tierWanted) { s += 15; reasons.push(`The ${e.tier.toLowerCase()} level you asked for`); }
      else if (gap === 0) { s += 15; reasons.push("Right seniority for your level"); }
      else if (gap > 0) s += 10;
      else s += Math.max(0, 15 + gap * 7);
      const free = 1 - e.activeJobs / e.maxActiveJobs;
      s += Math.round(free * 10);
      if (free > 0.5) reasons.push("Has capacity now");
      s += Math.round(((e.rating - 3) / 2) * 7 + Math.min(3, e.reviewsCount / 20));
      const fast = job.urgency === "EMERGENCY" ? 20 : job.urgency === "EXPRESS" ? 45 : 120;
      if (e.responseMins <= fast) { s += 5; if (job.urgency !== "STANDARD") reasons.push(`Replies in ~${e.responseMins} min`); }
      return { expert: e, score: Math.max(0, Math.min(100, s)), reasons: reasons.slice(0, 3) };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, take);
}
