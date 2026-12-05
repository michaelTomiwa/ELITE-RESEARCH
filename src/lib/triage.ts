import type { Service } from "@/db/schema";

// Elite Concierge triage: reads a free-text brief and guesses field + service.
// Keyword rules work offline; if ANTHROPIC_API_KEY is set, Claude refines the guess.
export const FIELDS: Record<string, string[]> = {
  "Education": ["education", "teaching", "pupils", "students' performance", "curriculum", "classroom", "school"],
  "Business Education": ["business education", "secretarial", "office", "entrepreneurship", "marketing", "accounting", "sme"],
  "Computer Science": ["machine learning", "deep learning", "neural", "python", "system design", "algorithm", "cnn", "app", "software", "ai "],
  "Health Sciences": ["nursing", "health", "patient", "clinical", "hospital", "disease", "public health", "medical"],
  "Social Sciences": ["social work", "psychology", "sociology", "survey", "behaviour", "community", "gender"],
  "Engineering": ["civil", "pavement", "soil", "structural", "mechanical", "electrical", "energy"],
  "Agriculture & Life Sciences": ["agric", "crop", "farm", "soil seed", "biology", "livestock", "rice"],
  "Law & Humanities": ["law", "legal", "literature", "english", "theology", "history", "yoruba", "novel"],
  "Economics & Finance": ["economics", "finance", "tax", "bank", "gdp", "inflation", "audit"],
};

const SERVICE_KEYS: [Service, string[]][] = [
  ["RESCUE", ["lost", "deleted", "crashed", "stolen", "corrupt", "laptop", "recover", "missing file"]],
  ["PLAGIARISM_CHECK", ["turnitin", "plagiarism", "similarity", "ai check", "ai detection"]],
  ["DATA_ANALYSIS", ["spss", "analysis", "regression", "stata", "chapter four", "chapter 4", "results", "r studio", "anova"]],
  ["DEFENCE_COACHING", ["defence", "defense", "viva", "presentation", "slides"]],
  ["PUBLICATION", ["journal", "publish", "manuscript", "scopus", "paper"]],
  ["EDITING", ["correction", "supervisor", "edit", "proofread", "format", "red pen"]],
  ["PROPOSAL", ["proposal", "topic", "chapter one", "chapter 1", "background"]],
];

export interface Triage { field: string; service: Service; confidence: number; summary: string }

export function ruleTriage(text: string): Triage {
  const t = ` ${text.toLowerCase()} `;
  let field = "Education", best = 0;
  for (const [f, keys] of Object.entries(FIELDS)) {
    const hits = keys.filter((k) => t.includes(k)).length;
    if (hits > best) { best = hits; field = f; }
  }
  let service: Service = "CONSULTATION", sBest = 0;
  for (const [s, keys] of SERVICE_KEYS) {
    const hits = keys.filter((k) => t.includes(k)).length;
    if (hits > sBest) { sBest = hits; service = s; }
  }
  const confidence = Math.min(1, 0.35 + 0.15 * (best + sBest));
  return { field, service, confidence, summary: text.slice(0, 180) };
}

export async function triage(text: string): Promise<Triage> {
  const base = ruleTriage(text);
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key || base.confidence >= 0.8) return base;
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: "claude-haiku-5-5",
        max_tokens: 200,
        messages: [{
          role: "user",
          content: `Classify this research help request. Reply with JSON only: {"field": one of ${JSON.stringify(Object.keys(FIELDS))}, "service": one of ["CONSULTATION","PROPOSAL","DATA_ANALYSIS","EDITING","PLAGIARISM_CHECK","RESCUE","DEFENCE_COACHING","PUBLICATION"], "summary": "one sentence"}\n\nRequest: ${text.slice(0, 2000)}`,
        }],
      }),
      signal: AbortSignal.timeout(6000),
    });
    const data = await res.json();
    const parsed = JSON.parse(data.content?.[0]?.text ?? "{}");
    return { field: parsed.field ?? base.field, service: parsed.service ?? base.service, confidence: 0.9, summary: parsed.summary ?? base.summary };
  } catch {
    return base;
  }
}
