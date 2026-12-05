// Elite Research Institute — data model (Postgres on Supabase, Drizzle ORM)
import {
  pgTable, varchar, text, integer, boolean, timestamp, doublePrecision, index, uniqueIndex,
} from "drizzle-orm/pg-core";
import { DOC_CATEGORIES } from "../lib/storeLabels";

const int = (name: string) => integer(name);
const double = (name: string) => doublePrecision(name);
const datetime = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });
// Enums are stored as text with a TypeScript-level enum, so adding a value never needs a migration.
const pgText = <U extends string, T extends Readonly<[U, ...U[]]>>(name: string, values: T) => text(name, { enum: values });

const id = () => varchar("id", { length: 32 }).primaryKey();
const createdAt = () => datetime("created_at").notNull().defaultNow();

export const ROLES = ["CLIENT", "EXPERT", "ADMIN", "AUTHOR"] as const;
export const TIERS = ["PROFESSOR", "DOCTOR", "MASTERS", "ANALYST"] as const;
export const SERVICES = [
  "CONSULTATION", "PROPOSAL", "DATA_ANALYSIS", "EDITING",
  "PLAGIARISM_CHECK", "RESCUE", "DEFENCE_COACHING", "PUBLICATION",
] as const;
export const URGENCIES = ["STANDARD", "PRIORITY", "EXPRESS", "EMERGENCY"] as const;
export const REQUEST_STATUS = [
  "MATCHING", "AWAITING_PAYMENT", "IN_PROGRESS", "IN_REVIEW",
  "REVISION", "COMPLETED", "CANCELLED", "DISPUTED",
] as const;
export const MILESTONE_STATUS = ["PENDING", "FUNDED", "SUBMITTED", "RELEASED", "REFUNDED"] as const;

export type Tier = (typeof TIERS)[number];
export type Service = (typeof SERVICES)[number];
export type Urgency = (typeof URGENCIES)[number];
export type RequestStatus = (typeof REQUEST_STATUS)[number];

// ---------- Identity ----------
export const users = pgTable("users", {
  id: id(),
  name: varchar("name", { length: 120 }),
  email: varchar("email", { length: 190 }).unique(),
  phone: varchar("phone", { length: 20 }).unique(),
  emailVerified: datetime("email_verified"),
  phoneVerified: datetime("phone_verified"),
  image: varchar("image", { length: 500 }),
  role: pgText("role", ROLES).notNull().default("CLIENT"),
  institution: varchar("institution", { length: 190 }),
  level: varchar("level", { length: 40 }),
  referralCode: varchar("referral_code", { length: 16 }).notNull().unique(),
  referredById: varchar("referred_by_id", { length: 32 }),
  createdAt: createdAt(),
});

export const otpCodes = pgTable("otp_codes", {
  id: id(),
  target: varchar("target", { length: 190 }).notNull(),
  channel: pgText("channel", ["email", "sms"] as const).notNull(),
  codeHash: varchar("code_hash", { length: 128 }).notNull(),
  attempts: int("attempts").notNull().default(0),
  expiresAt: datetime("expires_at").notNull(),
  consumedAt: datetime("consumed_at"),
  createdAt: createdAt(),
}, (t) => ({ targetIdx: index("otp_target_idx").on(t.target) }));

// ---------- The Elite Research Team ----------
// Every job is done by Elite's own team. Clients only ever see a codename ("Prof. A", "Dr. B");
// the member's real identity lives on their private `users` row and is visible to Elite admins only.
export const experts = pgTable("experts", {
  id: id(),
  userId: varchar("user_id", { length: 32 }).notNull().unique(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  title: varchar("title", { length: 20 }).notNull(),          // Prof. / Dr. / M.Sc. / Analyst
  displayName: varchar("display_name", { length: 120 }).notNull(), // public codename letter, e.g. "A"
  tier: pgText("tier", TIERS).notNull(),
  headline: varchar("headline", { length: 200 }).notNull(),
  bio: text("bio").notNull(),
  fields: text("fields").notNull(),       // JSON string[]
  services: text("services").notNull(),   // JSON Service[]
  baseRateNgn: int("base_rate_ngn").notNull(),
  yearsExp: int("years_exp").notNull().default(0),
  publications: int("publications").notNull().default(0),
  rating: double("rating").notNull().default(5),
  reviewsCount: int("reviews_count").notNull().default(0),
  activeJobs: int("active_jobs").notNull().default(0),
  maxActiveJobs: int("max_active_jobs").notNull().default(5),
  verified: boolean("verified").notNull().default(false),
  available: boolean("available").notNull().default(true),
  responseMins: int("response_mins").notNull().default(30),
  createdAt: createdAt(),
});

// ---------- The job pipeline ----------
export const requests = pgTable("requests", {
  id: id(),
  ref: varchar("ref", { length: 16 }).notNull().unique(),     // ERI-7K2QX
  clientId: varchar("client_id", { length: 32 }).notNull(),
  expertId: varchar("expert_id", { length: 32 }),
  service: pgText("service", SERVICES).notNull(),
  field: varchar("field", { length: 120 }).notNull(),
  level: varchar("level", { length: 40 }).notNull(),
  title: varchar("title", { length: 250 }).notNull(),
  brief: text("brief").notNull(),
  pages: int("pages").notNull().default(0),
  deadline: datetime("deadline").notNull(),
  urgency: pgText("urgency", URGENCIES).notNull(),
  tierWanted: pgText("tier_wanted", TIERS),
  quoteNgn: int("quote_ngn").notNull(),
  platformFeeNgn: int("platform_fee_ngn").notNull(),
  status: pgText("status", REQUEST_STATUS).notNull().default("MATCHING"),
  matchScores: text("match_scores"),      // JSON shortlist from the concierge
  isRescue: boolean("is_rescue").notNull().default(false),
  createdAt: createdAt(),
  updatedAt: datetime("updated_at").notNull().defaultNow().$onUpdate(() => new Date()),
}, (t) => ({ clientIdx: index("req_client_idx").on(t.clientId), expertIdx: index("req_expert_idx").on(t.expertId) }));

export const requestEvents = pgTable("request_events", {
  id: id(),
  requestId: varchar("request_id", { length: 32 }).notNull(),
  kind: varchar("kind", { length: 40 }).notNull(),
  note: text("note"),
  createdAt: createdAt(),
});

export const milestones = pgTable("milestones", {
  id: id(),
  requestId: varchar("request_id", { length: 32 }).notNull(),
  order: int("ord").notNull(),
  title: varchar("title", { length: 160 }).notNull(),
  amountNgn: int("amount_ngn").notNull(),
  status: pgText("status", MILESTONE_STATUS).notNull().default("PENDING"),
  dueAt: datetime("due_at"),
  createdAt: createdAt(),
});

export const messages = pgTable("messages", {
  id: id(),
  requestId: varchar("request_id", { length: 32 }).notNull(),
  senderId: varchar("sender_id", { length: 32 }),
  isBot: boolean("is_bot").notNull().default(false),
  body: text("body").notNull(),
  fileId: varchar("file_id", { length: 32 }),
  readAt: datetime("read_at"),
  createdAt: createdAt(),
}, (t) => ({ threadIdx: index("msg_thread_idx").on(t.requestId, t.createdAt) }));

export const files = pgTable("files", {
  id: id(),
  requestId: varchar("request_id", { length: 32 }),
  ownerId: varchar("owner_id", { length: 32 }).notNull(),
  name: varchar("name", { length: 250 }).notNull(),
  path: varchar("path", { length: 500 }).notNull(),
  sizeBytes: int("size_bytes").notNull(),
  mime: varchar("mime", { length: 120 }).notNull(),
  kind: pgText("kind", ["upload", "delivery", "fragment"] as const).notNull().default("upload"),
  createdAt: createdAt(),
});

export const payments = pgTable("payments", {
  id: id(),
  userId: varchar("user_id", { length: 32 }).notNull(),
  requestId: varchar("request_id", { length: 32 }),
  milestoneId: varchar("milestone_id", { length: 32 }),
  kind: pgText("kind", ["milestone", "store"] as const).notNull().default("milestone"),
  reference: varchar("reference", { length: 64 }).notNull().unique(),
  amountNgn: int("amount_ngn").notNull(),
  status: pgText("status", ["pending", "success", "failed"] as const).notNull().default("pending"),
  provider: varchar("provider", { length: 20 }).notNull().default("paystack"),
  createdAt: createdAt(),
});

export const reviews = pgTable("reviews", {
  id: id(),
  requestId: varchar("request_id", { length: 32 }).notNull().unique(),
  expertId: varchar("expert_id", { length: 32 }).notNull(),
  stars: int("stars").notNull(),
  comment: text("comment"),
  createdAt: createdAt(),
});

export const notifications = pgTable("notifications", {
  id: id(),
  userId: varchar("user_id", { length: 32 }).notNull(),
  title: varchar("title", { length: 160 }).notNull(),
  body: text("body").notNull(),
  link: varchar("link", { length: 300 }),
  readAt: datetime("read_at"),
  createdAt: createdAt(),
});

// ---------- Elite Document Store ----------
export { DOC_CATEGORIES };
export type { DocCategory } from "../lib/storeLabels";

export const documents = pgTable("documents", {
  id: id(),
  slug: varchar("slug", { length: 140 }).notNull().unique(),
  title: varchar("title", { length: 250 }).notNull(),
  category: pgText("category", DOC_CATEGORIES).notNull(),
  field: varchar("field", { length: 120 }).notNull(),
  level: varchar("level", { length: 40 }).notNull(),
  year: int("year").notNull(),
  pages: int("pages").notNull().default(0),
  priceNgn: int("price_ngn").notNull(),
  abstract: text("abstract").notNull(),
  contents: text("contents").notNull().default(""),   // one table-of-contents line per row
  format: varchar("format", { length: 12 }).notNull().default("PDF"),
  filePath: varchar("file_path", { length: 500 }).notNull(),
  fileName: varchar("file_name", { length: 250 }).notNull(),
  fileSize: int("file_size").notNull().default(0),
  previewPath: varchar("preview_path", { length: 500 }),
  published: boolean("published").notNull().default(true),
  featured: boolean("featured").notNull().default(false),
  sales: int("sales").notNull().default(0),
  downloads: int("downloads").notNull().default(0),
  createdAt: createdAt(),
}, (t) => ({ catIdx: index("doc_category_idx").on(t.category, t.published) }));

export const documentAccess = pgTable("document_access", {
  id: id(),
  userId: varchar("user_id", { length: 32 }).notNull(),
  documentId: varchar("document_id", { length: 32 }).notNull(),
  paymentId: varchar("payment_id", { length: 32 }),
  licensedPath: varchar("licensed_path", { length: 500 }),   // buyer-stamped PDF, made on first download
  createdAt: createdAt(),
}, (t) => ({ uniq: uniqueIndex("document_access_uniq").on(t.userId, t.documentId) }));

// One store checkout can hold several documents.
export const paymentItems = pgTable("payment_items", {
  id: id(),
  paymentId: varchar("payment_id", { length: 32 }).notNull(),
  documentId: varchar("document_id", { length: 32 }).notNull(),
  priceNgn: int("price_ngn").notNull(),
}, (t) => ({ payIdx: index("payment_items_payment_idx").on(t.paymentId) }));

// ---------- Referral programme ----------
export const referralEarnings = pgTable("referral_earnings", {
  id: id(),
  earnerId: varchar("earner_id", { length: 32 }).notNull(),
  paymentId: varchar("payment_id", { length: 32 }).notNull().unique(),
  amountNgn: int("amount_ngn").notNull(),
  status: pgText("status", ["pending", "paid"] as const).notNull().default("pending"),
  createdAt: createdAt(),
});
