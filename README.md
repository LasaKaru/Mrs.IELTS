# Mrs.IELTS — mrsielts.com

A secure, SEO-optimized, **freemium IELTS preparation platform** that is also a full online
school (LMS): classrooms, assessments, grading, community — free forever for 90% of content,
sustained by optional premium subscriptions and transparent donations.

**Stack:** Next.js 15 (App Router, RSC, Server Actions, strict TypeScript) · Payload CMS 3
(collections, RBAC, admin panel, hooks — installed inside the Next app) · PostgreSQL ·
Tailwind CSS + shadcn/ui-style components + Framer Motion · Stripe · Resend · Vercel + Cloudflare.

---

## 1. Project structure

```
src/
├── payload.config.ts          # Payload CMS: DB, collections, email, rate limiting, CSRF
├── payload-types.ts           # Generated types (regenerate: npm run generate:types)
├── access/index.ts            # ★ Central RBAC helpers (isAdmin, isApprovedTeacher, hasPremiumAccess…)
├── collections/               # ★ Data model + access control + workflow hooks
│   ├── Users.ts               #   roles, subscription status, teacher applications, quiz results
│   ├── Posts.ts               #   community posts — pending → admin approve/reject workflow
│   ├── Classrooms.ts          #   teacher-owned, join codes, capacity
│   ├── Enrollments.ts         #   student↔classroom, teacher-scoped visibility
│   ├── Assessments.ts         #   MCQ/writing/speaking questions, due dates, hidden answer keys
│   ├── Submissions.ts         #   student answers, due-date enforcement, privacy
│   ├── Grades.ts              #   score + written/voice feedback, teacher-owns-assessment check
│   ├── Lessons.ts             #   platform content, free|premium field-level gating
│   ├── Donations.ts           #   webhook-created, admin-only reads
│   └── Media.ts               #   authenticated uploads
├── actions/                   # Server Actions (Zod-validated, server-side auth)
│   ├── auth.ts                #   register (role whitelist!), login, logout
│   ├── assessment.ts          #   onboarding quiz scoring (answer key server-only)
│   ├── posts.ts               #   create post → pending
│   ├── classrooms.ts          #   create classroom / join by code (capacity checked)
│   └── stripe.ts              #   subscription + donation checkout, customer portal
├── lib/
│   ├── auth.ts                #   getCurrentUser / requireUser / requireRole / requirePremium
│   ├── school.ts              #   assertClassroomAccess, enrollment checks
│   ├── stripe.ts              #   server-only Stripe client
│   └── validation.ts          #   all Zod schemas
├── app/
│   ├── (payload)/             # Payload admin panel (/admin) + REST/GraphQL API
│   ├── (frontend)/            # Public site + app
│   │   ├── page.tsx           #   animated landing (Framer Motion)
│   │   ├── (auth)/login|register|verify
│   │   ├── onboarding/assessment
│   │   ├── dashboard/         #   one route, role-based rendering (student|teacher|admin)
│   │   ├── lessons/ [slug]    #   SEO content, premium gating
│   │   ├── community/         #   moderated posts
│   │   ├── classrooms/ [id]   #   browse/join, roster + assessments
│   │   ├── pricing/ donate/   #   Stripe checkout entry points
│   │   └── sitemap.ts robots.ts privacy/ terms/
│   └── api/stripe/webhook/    # ★ signature-verified subscription sync
├── components/                # ui/ (shadcn-style), landing/, dashboard/, school/, auth/…
├── middleware.ts              # cookie-presence redirects (UX only — real auth is server-side)
└── seed/run.ts                # first admin + demo users + sample lessons
```

## 2. Setup

### Prerequisites
- Node.js ≥ 20.9 (Node 22 recommended), pnpm or npm
- A PostgreSQL database — [Neon](https://neon.tech), [Supabase](https://supabase.com) or local Docker:
  ```bash
  docker run -d --name mrsielts-pg -e POSTGRES_PASSWORD=postgres \
    -e POSTGRES_DB=mrsielts -p 5432:5432 postgres:16
  ```
- A [Stripe](https://dashboard.stripe.com) account in **test mode**

### Steps

```bash
# 1. Install
pnpm install         # or npm install

# 2. Environment
cp .env.example .env
# Fill in: DATABASE_URI, PAYLOAD_SECRET (openssl rand -hex 32), Stripe keys

# 3. Create Stripe products (test mode) → paste price IDs into .env
#    Premium Monthly ($9/mo)  → STRIPE_PRICE_PREMIUM_MONTHLY
#    Premium Yearly  ($79/yr) → STRIPE_PRICE_PREMIUM_YEARLY

# 4. Seed the first admin + demo users + sample lessons
pnpm seed
#    admin:   SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD (from .env)
#    teacher: teacher@mrsielts.com / demo-teacher-pass1  (pre-approved)
#    student: student@mrsielts.com / demo-student-pass1

# 5. Run
pnpm dev
# → http://localhost:3000        (site)
# → http://localhost:3000/admin  (Payload admin panel)
```

Payload auto-creates/migrates tables in dev mode on first run. For production use
`payload migrate:create` / `payload migrate` instead of dev push.

### Using Supabase as the database (recommended)

Only the **Postgres database** from Supabase is used — Payload provides auth, admin
panel and the API, so you do NOT need Supabase Auth, RLS policies, or the Supabase
JS client.

1. Go to [supabase.com](https://supabase.com) → **New project**. Pick a region close
   to you and set a **Database password** — write it down, you need it in step 3.
2. When the project is ready, click the green **Connect** button (top of the
   dashboard) → under **Connection String**, choose **Session pooler**. Copy the URI.
   It looks like:
   ```
   postgresql://postgres.abcdefghijklmnop:[YOUR-PASSWORD]@aws-0-ap-south-1.pooler.supabase.com:5432/postgres
   ```
3. In `.env`, set `DATABASE_URI` to that string with `[YOUR-PASSWORD]` replaced by
   your real database password (no square brackets). If the password contains
   special characters like `@ : / # ?`, URL-encode them (`@` → `%40`, `#` → `%23`).
4. Start the app: `pnpm dev`. On first run Payload creates all tables automatically
   (you'll see them appear in Supabase → Table Editor). Then run `pnpm seed`.

Why Session pooler? It works on IPv4 home/office networks (the "direct connection"
string is IPv6-only) and supports everything Payload needs, including schema push
in dev. The **Transaction pooler** (port 6543) is only for serverless deployments —
if you use it on Vercel later, keep using the session pooler URI for running
migrations locally.

Optional later: Supabase **Storage** can host uploaded media via its S3-compatible
endpoint + `@payloadcms/storage-s3` (see Deployment notes).

### Stripe webhooks (local)

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
# copy the whsec_… it prints into STRIPE_WEBHOOK_SECRET
```

Handled events: `checkout.session.completed` (premium + donations),
`customer.subscription.updated/deleted`, `invoice.payment_failed`.

### Email

Without `RESEND_API_KEY`, verification emails are **logged to the server console** —
copy the `/verify?token=…` link from the terminal in development. Set the key in
production for real delivery.

## Troubleshooting

### `Error: missing secret key. A secret key is needed to secure Payload.`
Next.js started without your environment variables. In order:

1. **Create the file.** In the project root:
   - macOS/Linux: `cp .env.example .env`
   - Windows (cmd): `copy .env.example .env`  ·  PowerShell: `Copy-Item .env.example .env`
2. **Set `PAYLOAD_SECRET`** to any long random string. No openssl on Windows? Use:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
3. **Set `DATABASE_URI`** to your real PostgreSQL connection string.
4. **Check the filename.** It must be exactly `.env` — Windows Notepad silently saves
   `.env.txt`. In Explorer enable "File name extensions", or run `dir /a` to verify.
   (`.env.local` also works if you prefer.)
5. **Restart the dev server.** Env files are read only at startup — Ctrl+C, then
   `pnpm dev` again.

### `ECONNREFUSED` / `password authentication failed` on startup
`DATABASE_URI` points at a database that isn't running or has wrong credentials. Start
Postgres (see the Docker one-liner above) or fix the connection string, then restart.

### Verification email never arrives in development
Without `RESEND_API_KEY`, emails are printed to the dev-server terminal. Copy the
`/verify?token=…` link from the console output. Seeded users (`pnpm seed`) are already
verified and can log in immediately.

## 3. Security model (read this before extending)

1. **Never trust the client.** Every mutation is a Server Action that (a) validates input
   with Zod, (b) resolves the user from the HTTP-only cookie, (c) writes through Payload
   with `overrideAccess: false` + `user`, so collection access control applies again.
2. **RBAC lives in `src/access` + each collection's `access` config** — enforced identically
   for the admin panel, REST, GraphQL and the Local API.
3. **Roles are unforgeable**: the `role` field is admin-only at the field level; public
   registration whitelists `student | teacher` via Zod; `admin` cannot be self-assigned.
4. **Premium is server-gated**: `Lessons.content` has field-level read access — premium text
   is stripped from responses before it ever leaves the server.
5. **Data isolation**: teachers only see their own classrooms/enrollments/submissions
   (query-constrained access like `'classroom.teacher': { equals: user.id }`); students only
   see their own submissions and grades.
6. **Stripe**: webhook signature verification; subscription status is only ever written by
   the webhook or an admin; secret key is `server-only`.
7. **Misc**: login lockout (5 attempts / 10 min), CSRF/CORS restricted to our origin, security
   headers in `next.config.mjs`, cookie-presence middleware for UX, secrets only via env.
8. **Put Cloudflare in front in production**: WAF, DDoS protection, Turnstile on auth forms
   (env keys already stubbed in `.env.example`).

## 4. What's MVP-ready vs. prepared for later

| Area | Status |
|---|---|
| Animated landing, login/register with role selection, email verification | ✅ MVP |
| Onboarding assessment quiz → band estimate + weak skills on profile | ✅ MVP |
| Lessons with free/premium server-side gating, SEO (metadata, JSON-LD, sitemap, robots) | ✅ MVP |
| Community posts → pending → admin approve/reject with reason | ✅ MVP |
| Teacher applications → admin approval → classrooms with join codes + capacity | ✅ MVP |
| Assessments/Submissions/Grades collections with full RBAC + due-date enforcement | ✅ MVP (data layer) |
| Stripe premium subscriptions + donations + customer portal + webhook sync | ✅ MVP |
| Admin overview dashboard + full Payload admin panel | ✅ MVP |
| In-app assessment builder & grading UI, voice-feedback recorder | 🔜 Phase 2 (use admin panel meanwhile) |
| Advanced reports, streaks/gamification, certificates, realtime, i18n, AI feedback | 🔜 Phase 3+ |
| Google/Apple OAuth (payload-authjs or better-auth) | 🔜 Phase 2 |
| S3/R2 media storage adapter, Turnstile wiring, Sentry | 🔜 Before production launch |

## 5. Deployment (Vercel + Cloudflare)

1. Push to GitHub, import into Vercel, set all env vars from `.env.example`
   (`NEXT_PUBLIC_SERVER_URL` = your production URL).
2. Use a pooled Postgres connection string (Neon/Supabase pooler) for serverless.
3. Add the production Stripe webhook endpoint (`https://your-domain/api/stripe/webhook`)
   and its `whsec_…` secret.
4. Point the domain through Cloudflare (proxy on): enable WAF, bot fight mode, and add
   Turnstile to the auth forms (Phase 2 stub).
5. Swap Media storage to Cloudflare R2 / Supabase Storage via `@payloadcms/storage-s3`.
6. Submit `sitemap.xml` in Google Search Console on day one.

## 6. Extending

- **Phase 2 — full grading UX**: build teacher grading pages on top of the existing
  `Submissions`/`Grades` access rules; add per-question rubric fields to `Grades`; MCQs can
  auto-grade in a `beforeChange` hook on `Submissions` (answer key already hidden from students).
- **Phase 3 — engagement**: streaks/XP fields on `Users`, a `DailyActivity` collection,
  PWA manifest, Supabase Realtime or Pusher for live classroom updates.
- **AI features**: essay pre-scoring with an LLM before teacher review; personalized study
  plans from `assessmentResults`.

---

⚠️ Replace `/privacy` and `/terms` placeholders with lawyer-reviewed documents, and use only
**original content** (no official Cambridge/IELTS papers — copyright) before going live.
