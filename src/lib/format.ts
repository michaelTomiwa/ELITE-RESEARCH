export const naira = (n: number) => "₦" + Math.round(n).toLocaleString("en-NG");
export const SERVICE_LABEL: Record<string, string> = {
  CONSULTATION: "Research consultation",
  PROPOSAL: "Proposal & topic development",
  DATA_ANALYSIS: "Data analysis (SPSS, R, Python)",
  EDITING: "Editing & supervisor corrections",
  PLAGIARISM_CHECK: "Plagiarism & AI check",
  RESCUE: "Rescue Desk — lost work recovery",
  DEFENCE_COACHING: "Defence coaching",
  PUBLICATION: "Journal publication support",
};
export const TIER_LABEL: Record<string, string> = {
  PROFESSOR: "Professor", DOCTOR: "Doctorate (PhD)", MASTERS: "Masters", ANALYST: "Research Analyst",
};
export const STATUS_LABEL: Record<string, string> = {
  MATCHING: "Matching", AWAITING_PAYMENT: "Awaiting payment", IN_PROGRESS: "In progress",
  IN_REVIEW: "In review", REVISION: "Revision", COMPLETED: "Completed", CANCELLED: "Cancelled", DISPUTED: "Disputed",
};
