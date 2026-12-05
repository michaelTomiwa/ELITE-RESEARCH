// Starting data for demo mode and `npm run db:seed`.
// TEAM: Elite's own desks. Clients only ever see codenames. Real identities stay private (admin only).
// DOCUMENTS: sample store items so the store can be tried end to end. Replace them in Admin → Store.
import type { DocCategory, Service, Tier } from "@/db/schema";

export interface ExpertView {
  id: string; slug: string; title: string; displayName: string; tier: Tier; headline: string; bio: string;
  fields: string[]; services: Service[]; baseRateNgn: number; rating: number; reviewsCount: number;
  activeJobs: number; maxActiveJobs: number; verified: boolean; available: boolean; responseMins: number; initials: string;
}

export const TIER_TITLE: Record<Tier, string> = { PROFESSOR: "Prof.", DOCTOR: "Dr.", MASTERS: "M.Sc.", ANALYST: "Analyst" };
export const codename = (e: { title: string; displayName: string }) => `${e.title} ${e.displayName}`;

const m = (x: Omit<ExpertView, "id" | "initials" | "title" | "rating" | "reviewsCount" | "verified" | "available" | "activeJobs">): ExpertView => ({
  ...x, title: TIER_TITLE[x.tier], id: `demo-${x.slug}`, initials: x.displayName,
  rating: 5, reviewsCount: 0, verified: true, available: true, activeJobs: 0,
});

export const DEMO_EXPERTS: ExpertView[] = [
  m({ slug: "prof-a", displayName: "A", tier: "PROFESSOR", headline: "Education & Business Education desk lead",
    bio: "Leads the education desk: topic approval, research design, Chapter Three methodology and final sign-off on postgraduate work.",
    fields: ["Education", "Business Education"], services: ["PROPOSAL", "DATA_ANALYSIS", "DEFENCE_COACHING", "PUBLICATION"],
    baseRateNgn: 75000, maxActiveJobs: 4, responseMins: 90 }),
  m({ slug: "prof-b", displayName: "B", tier: "PROFESSOR", headline: "Computing, Engineering & Health Informatics desk lead",
    bio: "Leads technical and health-informatics projects: system design, machine-learning studies and journal-ready write-ups.",
    fields: ["Computer Science", "Health Sciences", "Engineering"], services: ["CONSULTATION", "DATA_ANALYSIS", "PUBLICATION", "DEFENCE_COACHING"],
    baseRateNgn: 80000, maxActiveJobs: 4, responseMins: 120 }),
  m({ slug: "dr-a", displayName: "A", tier: "DOCTOR", headline: "Quantitative methods & statistics desk",
    bio: "Runs SPSS, R and Stata analyses and writes plain-English interpretation under every table. First call for urgent Chapter Fours.",
    fields: ["Health Sciences", "Social Sciences", "Education", "Business Education"], services: ["DATA_ANALYSIS", "EDITING", "CONSULTATION", "RESCUE"],
    baseRateNgn: 45000, maxActiveJobs: 6, responseMins: 25 }),
  m({ slug: "msc-a", displayName: "A", tier: "MASTERS", headline: "Undergraduate & HND projects desk",
    bio: "Handles proposals, supervisor corrections and formatting for undergraduate and HND projects, often overnight.",
    fields: ["Economics & Finance", "Business Education", "Education"], services: ["PROPOSAL", "EDITING", "PLAGIARISM_CHECK", "RESCUE"],
    baseRateNgn: 25000, maxActiveJobs: 8, responseMins: 10 }),
  m({ slug: "msc-b", displayName: "B", tier: "MASTERS", headline: "Software projects & documentation desk",
    bio: "Builds and documents final-year software projects, then coaches the student to explain every part at defence.",
    fields: ["Computer Science", "Engineering"], services: ["CONSULTATION", "EDITING", "DEFENCE_COACHING", "RESCUE"],
    baseRateNgn: 28000, maxActiveJobs: 6, responseMins: 15 }),
  m({ slug: "analyst-a", displayName: "A", tier: "ANALYST", headline: "Similarity checks & rapid rewrites desk",
    bio: "Runs similarity and AI-writing reports within the hour and rewrites flagged sections while keeping the meaning.",
    fields: ["Education", "Social Sciences", "Law & Humanities", "Business Education"], services: ["PLAGIARISM_CHECK", "EDITING"],
    baseRateNgn: 5000, maxActiveJobs: 12, responseMins: 5 }),
];

export interface DocSeed {
  slug: string; title: string; category: DocCategory; field: string; level: string; year: number; priceNgn: number;
  abstract: string; contents: string[]; featured?: boolean;
}

export const DEMO_DOCS: DocSeed[] = [
  { slug: "ict-secretarial-efficiency", category: "PROJECT", title: "Impact of ICT on Secretarial Efficiency in Public Offices", field: "Business Education", level: "BSc", year: 2025, priceNgn: 3500, featured: true,
    abstract: "Survey of 180 secretarial staff examining how ICT adoption shapes speed, accuracy and records management.",
    contents: ["Chapter One: Introduction", "Chapter Two: Literature Review", "Chapter Three: Research Methods", "Chapter Four: Data Analysis", "Chapter Five: Summary & Recommendations", "Appendix: Questionnaire"] },
  { slug: "flipped-classroom-geography", category: "PROJECT", title: "Video-Based Flipped Classroom and Students' Interest in Geography", field: "Education", level: "MSc", year: 2026, priceNgn: 6000, featured: true,
    abstract: "Quasi-experimental study across six secondary schools comparing flipped and lecture instruction.",
    contents: ["Chapter One: Introduction", "Chapter Two: Review of Related Literature", "Chapter Three: Methodology", "Chapter Four: Results", "Chapter Five: Discussion", "Appendix: Lesson Plans & Instruments"] },
  { slug: "ppd-ml-detection", category: "PROJECT", title: "Machine Learning Detection of Postpartum Depression Severity", field: "Computer Science", level: "PhD", year: 2026, priceNgn: 12000, featured: true,
    abstract: "Compares CART, C4.5, Random Forest and Gradient Boosting on clinical screening data.",
    contents: ["Chapter One: Introduction", "Chapter Two: Literature Review", "Chapter Three: System Design", "Chapter Four: Experiments & Evaluation", "Chapter Five: Conclusion"] },
  { slug: "sales-promotion-patronage", category: "PROJECT", title: "Effect of Sales Promotion on Consumer Patronage of Retail Stores", field: "Business Education", level: "BSc", year: 2025, priceNgn: 3500,
    abstract: "Examines discounts, coupons and bonus packs as predictors of repeat patronage.",
    contents: ["Chapter One: Introduction", "Chapter Two: Literature Review", "Chapter Three: Methodology", "Chapter Four: Analysis", "Chapter Five: Conclusion"] },
  { slug: "chapter-three-survey-template", category: "TEMPLATE", title: "Chapter Three Template for Survey Research (fill-in-the-blanks)", field: "Education", level: "BSc", year: 2026, priceNgn: 2000, featured: true,
    abstract: "A structured Chapter Three with guidance notes: design, population, sampling, instrument, validity, reliability and analysis plan.",
    contents: ["Research Design", "Population of the Study", "Sample & Sampling Technique", "Research Instrument", "Validity & Reliability", "Method of Data Analysis"] },
  { slug: "proposal-template-postgrad", category: "TEMPLATE", title: "Postgraduate Research Proposal Template", field: "Social Sciences", level: "MSc", year: 2026, priceNgn: 2500,
    abstract: "The proposal layout most Nigerian postgraduate schools expect, with an example under every heading.",
    contents: ["Background to the Study", "Statement of the Problem", "Objectives & Research Questions", "Hypotheses", "Scope & Significance", "Proposed Methodology", "Work Plan & Budget"] },
  { slug: "likert-questionnaire-pack", category: "TEMPLATE", title: "Likert-Scale Questionnaire Pack (10 validated constructs)", field: "Business Education", level: "BSc", year: 2025, priceNgn: 1500,
    abstract: "Ready-to-adapt questionnaire sections for common constructs: job satisfaction, ICT use, motivation, service quality and more.",
    contents: ["Cover letter", "Demographics section", "10 construct sections", "Scoring guide"] },
  { slug: "spss-regression-guide", category: "GUIDE", title: "Run and Report Multiple Regression in SPSS: Step by Step", field: "Social Sciences", level: "BSc", year: 2026, priceNgn: 2500, featured: true,
    abstract: "Screenshots, assumption checks and APA-style write-ups for multiple regression, with a worked Chapter Four example.",
    contents: ["Preparing your data", "Assumption checks", "Running the model", "Reading the output", "Writing it up", "Worked example"] },
  { slug: "defence-question-bank", category: "GUIDE", title: "Project Defence Question Bank: 120 Questions and Model Answers", field: "Education", level: "BSc", year: 2026, priceNgn: 2000,
    abstract: "The questions panels ask most, grouped by chapter, with short model answers and tips for staying calm.",
    contents: ["Opening questions", "Chapter One questions", "Methodology questions", "Results questions", "Recommendations & contribution"] },
  { slug: "health-survey-dataset", category: "DATASET", title: "Maternal Health Survey Dataset (SPSS, 400 cases, codebook)", field: "Health Sciences", level: "MSc", year: 2025, priceNgn: 5000,
    abstract: "A clean, coded practice dataset with a full codebook for learning descriptive and inferential analysis.",
    contents: ["Codebook", "Variable view", "Practice exercises"] },
  { slug: "research-methods-past-questions", category: "PAST_QUESTIONS", title: "Research Methods Past Questions & Solutions (2019–2025)", field: "Social Sciences", level: "BSc", year: 2025, priceNgn: 1500,
    abstract: "Seven years of research methods exam questions with worked solutions.",
    contents: ["2019–2020", "2021–2022", "2023", "2024", "2025"] },
  { slug: "literature-review-chapter-ict", category: "CHAPTER", title: "Literature Review Chapter: ICT Adoption in Nigerian Education", field: "Education", level: "MSc", year: 2026, priceNgn: 3000,
    abstract: "A full conceptual, theoretical and empirical review on ICT adoption in schools, with a reference list in APA 7.",
    contents: ["Conceptual framework", "Theoretical framework (TAM, UTAUT)", "Empirical review", "Summary of reviewed literature", "References"] },
];
