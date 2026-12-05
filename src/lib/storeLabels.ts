// Client-safe store constants (no database imports).
export const DOC_CATEGORIES = ["PROJECT", "CHAPTER", "TEMPLATE", "DATASET", "GUIDE", "PAST_QUESTIONS"] as const;
export type DocCategory = (typeof DOC_CATEGORIES)[number];
export const CATEGORY_LABEL: Record<DocCategory, string> = {
  PROJECT: "Complete projects", CHAPTER: "Single chapters", TEMPLATE: "Templates", DATASET: "Datasets",
  GUIDE: "Guides & how-tos", PAST_QUESTIONS: "Past questions",
};
export const CATEGORY_ICON: Record<DocCategory, string> = {
  PROJECT: "📚", CHAPTER: "📄", TEMPLATE: "🧩", DATASET: "📊", GUIDE: "🧭", PAST_QUESTIONS: "📝",
};
export const LEVEL_ORDER = ["OND", "HND", "BSc", "PGD", "MSc", "PhD"];
export const fileSizeLabel = (b: number) => (b <= 0 ? "" : b < 1048576 ? `${Math.ceil(b / 1024)} KB` : `${(b / 1048576).toFixed(1)} MB`);
