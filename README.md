# Elite Research Institute — Platform v1

A marketplace for research support, run and regulated by Elite. Clients describe their work to the **Concierge bot**, get matched to verified experts (Professors, PhDs, Masters, Analysts), chat in a private workspace, and pay in **escrow milestones** through Paystack.

**Stack:** Next.js 14 (App Router, TypeScript) · Tailwind · **Supabase** (Postgres + private Storage) via Drizzle ORM · NextAuth (Google + SMS/email OTP) · Paystack · Termii SMS · SMTP email. Hosted on **Vercel**; your Hostinger domain points at it.

---

## 1. Run it locally

```bash
npm install
cp .env.example .env      # fill in values; leave DATABASE_URL as-is to run in DEMO MODE
npm run dev               # http://localhost:3000
```

**Demo mode:** while `DATABASE_URL` still contains `PASSWORD`, the site serves sample experts, vault items and a sample workspace at `/dashboard/r/demo`. Designers can review the UI without a database.

With a database:

```bash
npm run db:push           # creates all tables in Postgres (uses DIRECT_URL)
npm run db:seed           # loads the 6 SAMPLE experts + 4 vault items (replace with real profiles)
```

Put your own email in `ADMIN_EMAILS`. When you sign in with it, you become ADMIN automatically.

## 2. Deploy: GitHub → Vercel + Supabase

**Supabase (database + file storage)**
1. Create a project (region: London `eu-west-2`, closest to Nigeria with Vercel `lhr1`).
2. Project Settings → Database → Connection string: copy the **Transaction pooler** URL (port 6543) into `DATABASE_URL`, and the **Session pooler** URL (port 5432) into `DIRECT_URL`.
3. Project Settings → API: copy the Project URL into `SUPABASE_URL`, and the `service_role` key into `SUPABASE_SERVICE_ROLE_KEY`.
4. Locally, with those in `.env`: `npm run db:push` then `npm run db:seed`.
5. SQL Editor: run `supabase/setup.sql`. It turns on RLS on every table (so the public REST API exposes nothing) and creates the private `elite-files` bucket.

**Vercel (hosting)**
1. Import the GitHub repo. Framework: Next.js (detected). `vercel.json` pins functions to London (`lhr1`) next to the database.
2. Add every variable from `.env.example` under Settings → Environment Variables. Set `NEXTAUTH_URL` and `APP_URL` to your live URL.
3. Every push to `main` deploys to production, and every other branch gets a preview URL.

**Domain (bought on Hostinger)**: Vercel → Settings → Domains → add `eliteresearch.ng`. Then in Hostinger hPanel → DNS, add the `A` record (`76.76.21.21`) and the `www` CNAME (`cname.vercel-dns.com`) that Vercel shows. Keep Hostinger for email (MX records stay as they are).

**After deploying:**
- Google Cloud Console → OAuth client → Authorized redirect URI: `https://yourdomain/api/auth/callback/google`
- Paystack Dashboard → Settings → Webhook URL: `https://yourdomain/api/payments/webhook`
- Termii: register the sender ID `EliteRI` (approval takes 1–3 days). Until it's approved, OTPs print to the Vercel function log.
- Uploads through the API are capped at 4 MB (Vercel's request-body limit). For bigger files (SPSS datasets, scans), the next step is direct-to-Supabase signed uploads.

## 3. Architecture

```
Browser / future mobile app
        │ HTTPS
Vercel (edge + serverless, London)
        │
Next.js app  ── pages (UI) + /api routes (REST, JSON)
   ├── Supabase Postgres (Drizzle) users, experts, requests, milestones, messages, payments…
   ├── Supabase Storage (private)  uploads & deliveries, streamed only to people on the job
   └── Google OAuth · Termii SMS · SMTP · Paystack · Claude API (optional triage)
```

The API is plain JSON over HTTPS, so the **mobile app (phase 2, React Native/Expo)** can reuse the same routes. Only a token-based session endpoint needs adding.

### Folder map
```
src/
  app/                pages: / · /start · /experts · /experts/[slug] · /experts/apply · /rescue · /vault
                      /login · /dashboard · /dashboard/r/[id] · /admin · /pay/callback
  app/api/            REST endpoints (table below)
  components/         Navbar, Footer, ExpertCard, UrgencyClock, ConciergeChat, Workspace
  db/schema.ts        all tables     db/seed.ts   sample data
  lib/pricing.ts      price engine + milestone split       lib/matcher.ts   Elite Match Score
  lib/triage.ts       brief → field + service (rules, + Claude if a key is set)
  lib/otp.ts          OTP issue/verify (hashed, 10-min expiry, 5 attempts, 60s resend limit)
  lib/notify.ts       email + SMS      lib/events.ts   timeline + notifications
  lib/paystack.ts     checkout, verify, webhook signature   lib/fulfil.ts   payment → escrow → referral
```

## 4. The pipeline (request lifecycle)

`MATCHING → AWAITING_PAYMENT → IN_PROGRESS → IN_REVIEW → (REVISION ↺) → … → COMPLETED`

1. **Concierge** (`/start`) asks four short questions: brief → level → deadline → preferred tier.
2. **Triage** detects the field and service from the brief.
3. **Matcher** scores verified, available, not-full experts out of 100: field fit 40, service 20, seniority 15, capacity 10, reputation 10, speed for the urgency lane 5. The client sees the top 3, each with a price.
4. The client picks one and signs in if needed (their draft is kept). The request and its milestones are created, the workspace opens, and both parties get email/SMS.
5. **Escrow:** the client funds a milestone through Paystack. The webhook marks it FUNDED and the job IN_PROGRESS.
6. The expert marks the stage delivered. The client approves (released) or asks for changes.
7. When every stage is released, the job is COMPLETED. The client's review updates the expert's rating.

**Money split:** `PLATFORM_FEE_PERCENT` (default 30%) goes to Elite and the rest is the expert's payout. **Referral:** the referrer earns `REFERRAL_PERCENT` of the referred client's *first* successful payment.

**Pricing** = service base × tier (Prof 2.5 / PhD 1.8 / MSc 1.2 / Analyst 1) × urgency (7+ days 1.0 / 3–6 days 1.25 / 1–3 days 1.6 / under 24h 2.2) × level × length, rounded to ₦500. All of these tables are in `lib/pricing.ts`.

## 5. API routes

| Method | Route | Who | Purpose |
|---|---|---|---|
| POST | `/api/auth/otp` | public | Send a 6-digit code by SMS or email |
| * | `/api/auth/[...nextauth]` | public | Google + OTP sign-in, JWT session |
| POST | `/api/quote` | public | Live price (Urgency Clock) |
| POST | `/api/concierge` | public | Triage + ranked shortlist with prices |
| GET | `/api/experts` | public | Verified expert directory |
| POST | `/api/experts/apply` | user | Apply to join (enters the vetting queue) |
| GET/POST | `/api/requests` | user | List my jobs / create a job (runs matcher, creates milestones) |
| GET | `/api/requests/:id` | party | Workspace payload (request, milestones, files, timeline, expert) |
| POST | `/api/requests/:id/assign` | client/admin | Choose or reassign the expert (re-prices) |
| GET/POST | `/api/requests/:id/messages` | party | Chat (polled every 3s; phone numbers and emails auto-masked) |
| PATCH | `/api/milestones/:id` | party | `pay` · `submit` · `release` · `revise` |
| POST | `/api/payments/webhook` | Paystack | HMAC-verified `charge.success` → escrow |
| GET | `/api/payments/verify` | user | Browser callback after checkout |
| POST | `/api/files` · GET `/api/files/:id` | party | Private upload/download (4 MB, document types only) |
| POST | `/api/vault/:id` | user | Buy access to a Vault item |
| POST | `/api/reviews` | client | Rate a completed job |
| PATCH | `/api/admin/experts/:id` | admin | Verify, set tier, rate, capacity |
| PATCH | `/api/admin/users/:id` | admin | Change role (CLIENT / EXPERT / ADMIN / AUTHOR) |

## 6. Brand system

| Token | Hex | Use |
|---|---|---|
| Ink 900 | `#0B1F3A` | Primary text, dark sections. Signals authority |
| Scholar Gold 500 | `#C9A227` | CTAs, seals, highlights. Signals prestige |
| Parchment 50/100 | `#FBF9F4` / `#F7F3EA` | Page background. Calm for long reading |
| Emerald 600 | `#1F7A5C` | Success, released, "has capacity" |
| Ember 600 | `#C2410C` | Emergency lane, warnings |

Fonts: **Fraunces** (headings, academic serif), **Inter** (UI), **JetBrains Mono** (prices, refs, countdowns). All are self-hosted through `@fontsource`.

## 7. Roadmap (phase 2)
- Real-time chat over Supabase Realtime to replace 3-second polling
- Expert payouts through Paystack Transfers, plus an admin payout queue
- Blog with AUTHOR role (the role already exists in the schema)
- Watermarked PDF delivery for Vault items
- React Native (Expo) mobile app on the same API, with push notifications
- WhatsApp Business API alerts alongside SMS
