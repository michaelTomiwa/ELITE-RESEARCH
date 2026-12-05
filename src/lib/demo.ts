// SAMPLE profiles for demo mode and the first seed. Replace with your real, consented experts.
import type { Service, Tier } from "@/db/schema";

export interface ExpertView {
  id: string; slug: string; title: string; displayName: string; tier: Tier; headline: string; bio: string;
  fields: string[]; services: Service[]; baseRateNgn: number; yearsExp: number; publications: number;
  rating: number; reviewsCount: number; activeJobs: number; maxActiveJobs: number; verified: boolean;
  available: boolean; responseMins: number; initials: string;
}

const e = (x: Omit<ExpertView, "id" | "initials">): ExpertView => ({
  ...x, id: `demo-${x.slug}`, initials: x.displayName.split(" ").map((w) => w[0]).slice(0, 2).join(""),
});

export const DEMO_EXPERTS: ExpertView[] = [
  e({ slug: "prof-adeyemi", title: "Prof.", displayName: "Adeola Adeyemi", tier: "PROFESSOR",
    headline: "Professor of Educational Measurement · 28 yrs supervising PhDs",
    bio: "Has supervised over 60 postgraduate theses in education and business education. Known for turning weak Chapter Threes into defensible designs.",
    fields: ["Education", "Business Education"], services: ["PROPOSAL", "DATA_ANALYSIS", "DEFENCE_COACHING", "PUBLICATION"],
    baseRateNgn: 75000, yearsExp: 28, publications: 94, rating: 4.9, reviewsCount: 112, activeJobs: 2, maxActiveJobs: 4, verified: true, available: true, responseMins: 90 }),
  e({ slug: "prof-nwosu", title: "Prof.", displayName: "Chidi Nwosu", tier: "PROFESSOR",
    headline: "Professor of Computer Science · ML & health informatics",
    bio: "Leads an applied machine learning group. Reviews for Scopus-indexed journals and guides students from model design to publication.",
    fields: ["Computer Science", "Health Sciences", "Engineering"], services: ["CONSULTATION", "DATA_ANALYSIS", "PUBLICATION", "DEFENCE_COACHING"],
    baseRateNgn: 80000, yearsExp: 24, publications: 121, rating: 4.95, reviewsCount: 87, activeJobs: 1, maxActiveJobs: 4, verified: true, available: true, responseMins: 120 }),
  e({ slug: "dr-bello", title: "Dr.", displayName: "Hauwa Bello", tier: "DOCTOR",
    headline: "PhD Public Health · quantitative methods lead",
    bio: "Biostatistician who makes SPSS, R and Stata output readable. Fast, calm and exact under deadline pressure.",
    fields: ["Health Sciences", "Social Sciences"], services: ["DATA_ANALYSIS", "EDITING", "CONSULTATION", "RESCUE"],
    baseRateNgn: 45000, yearsExp: 12, publications: 31, rating: 4.9, reviewsCount: 203, activeJobs: 3, maxActiveJobs: 6, verified: true, available: true, responseMins: 25 }),
  e({ slug: "msc-olawale", title: "M.Sc.", displayName: "Tunde Olawale", tier: "MASTERS",
    headline: "M.Sc. Economics · proposals, corrections & formatting",
    bio: "Specialist in undergraduate and HND projects. Handles supervisor red-pen corrections overnight.",
    fields: ["Economics & Finance", "Business Education", "Education"], services: ["PROPOSAL", "EDITING", "PLAGIARISM_CHECK", "RESCUE"],
    baseRateNgn: 25000, yearsExp: 7, publications: 4, rating: 4.8, reviewsCount: 318, activeJobs: 2, maxActiveJobs: 8, verified: true, available: true, responseMins: 10 }),
  e({ slug: "msc-eze", title: "M.Sc.", displayName: "Grace Eze", tier: "MASTERS",
    headline: "M.Sc. Computer Science · systems, apps & documentation",
    bio: "Builds and documents final-year software projects, then coaches students to explain every line at defence.",
    fields: ["Computer Science", "Engineering"], services: ["CONSULTATION", "EDITING", "DEFENCE_COACHING", "RESCUE"],
    baseRateNgn: 28000, yearsExp: 6, publications: 3, rating: 4.85, reviewsCount: 141, activeJobs: 1, maxActiveJobs: 6, verified: true, available: true, responseMins: 15 }),
  e({ slug: "analyst-ibrahim", title: "B.Sc.", displayName: "Musa Ibrahim", tier: "ANALYST",
    headline: "Research Analyst · Turnitin checks & rapid rewrites",
    bio: "Runs similarity and AI reports within the hour and rewrites flagged sections while keeping your meaning.",
    fields: ["Education", "Social Sciences", "Law & Humanities", "Business Education"], services: ["PLAGIARISM_CHECK", "EDITING"],
    baseRateNgn: 5000, yearsExp: 4, publications: 0, rating: 4.9, reviewsCount: 540, activeJobs: 4, maxActiveJobs: 12, verified: true, available: true, responseMins: 5 }),
];

export const DEMO_VAULT = [
  { slug: "ict-secretarial-efficiency", title: "Impact of ICT on Secretarial Efficiency in Ijebu-Ode", field: "Business Education", level: "BSc", year: 2025, pages: 84, priceNgn: 3000,
    abstract: "Survey of 180 secretarial staff examining how ICT adoption shapes speed, accuracy and records management." },
  { slug: "flipped-classroom-geography", title: "Video-Based Flipped Classroom and Students' Interest in Geography", field: "Education", level: "MSc", year: 2026, pages: 132, priceNgn: 5000,
    abstract: "Quasi-experimental study across six secondary schools comparing flipped and lecture instruction." },
  { slug: "ppd-ml-detection", title: "Machine Learning Detection of Postpartum Depression Severity", field: "Computer Science", level: "PhD", year: 2026, pages: 214, priceNgn: 9000,
    abstract: "Compares CART, C4.5, Random Forest and Gradient Boosting on clinical screening data from South-West Nigeria." },
  { slug: "sales-promotion-patronage", title: "Effect of Sales Promotion on Consumer Patronage of Retail Stores", field: "Business Education", level: "BSc", year: 2025, pages: 76, priceNgn: 3000,
    abstract: "Examines discounts, coupons and bonus packs as predictors of repeat patronage in Ogbomoso." },
];
