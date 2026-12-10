# NextRojgar – Recommended Pre-Deployment Fixes

This checklist lists all recommended fixes and verification items identified during the pre-deployment audit of `next-rojgar-frontend`, `next-rojgar-backend`, and Supabase configuration.

---

## Critical Deployment Blockers

### 1. Lock Down CORS Configuration & Fix `FRONTEND_URL` Parsing
- **Blocks Deployment:** Yes
- **Exact File:** `next-rojgar-backend/src/app.ts` (lines 20–43)
- **Problem:**
  - Line 38 has an unconditional fallback `return callback(null, true);`, which allows **every** origin in production.
  - Lines 33–34 allow `http://localhost:*` and `http://127.0.0.1:*` in all environments (including production).
  - Line 23 treats `process.env.FRONTEND_URL` as a single string instead of splitting comma-separated values as documented in `next-rojgar-backend/.env.example`.
- **Why It Matters:** Any third-party website can make cross-origin requests to the production API.
- **Recommended Solution:**
  - Parse `process.env.FRONTEND_URL` with `.split(",").map(s => s.trim()).filter(Boolean)`.
  - Allow `localhost` / `127.0.0.1` origins only when `process.env.NODE_ENV !== "production"`.
  - Reject disallowed origins with `callback(new Error("Not allowed by CORS"))` instead of `callback(null, true)`.

---

### 2. Upgrade Next.js to Fix Security Advisories
- **Blocks Deployment:** Yes
- **Exact File:** `next-rojgar-frontend/package.json` (line 15, line 25) and `next-rojgar-frontend/package-lock.json`
- **Problem:** `next` is pinned to `16.4.3`, which has 7 moderate-severity advisories (affecting `16.0.0 - 16.4.4`), including cache poisoning in Cache Components (`cacheComponents: true` is enabled in `next-rojgar-frontend/next.config.ts`).
- **Why It Matters:** Exposes the production frontend to known cache disclosure and cache poisoning vulnerabilities.
- **Recommended Solution:** Upgrade `next` and `eslint-config-next` to `16.5.1` or later and verify with `npm audit --omit=dev`.

---

### 3. Fix Admin Dashboard Stats Using Unauthenticated Anon Client
- **Blocks Deployment:** Yes
- **Exact File:** `next-rojgar-backend/src/routes/admin.routes.ts` (lines 4, 21, 34)
- **Problem:** `GET /api/v1/admin/dashboard/stats` uses `requireAdmin` middleware, but queries the unauthenticated `supabase` client instead of `res.locals.supabase`.
- **Why It Matters:** Under Supabase RLS (where anon users can only read `status = 'published'`), draft and archived records will not be counted, breaking admin dashboard statistics.
- **Recommended Solution:** Replace `supabase` with `res.locals.supabase` inside the `/dashboard/stats` handler (consistent with `jobs.routes.ts`, `admit-cards.routes.ts`, `results.routes.ts`, and `answer-keys.routes.ts`).

---

### 4. Fix Data Loss When Editing Jobs in Admin UI
- **Blocks Deployment:** Yes
- **Exact File:** `next-rojgar-frontend/app/admin/jobs/page.tsx` (lines 168–190)
- **Problem:** `openEditForm(job)` resets `description`, `qualification`, `official_notification_url`, and `official_application_url` to `""` because those fields are missing from the `Job` TypeScript interface used by the list view.
- **Why It Matters:** Editing and saving any existing job silently overwrites its description, qualification, and official URLs with empty strings in PostgreSQL.
- **Recommended Solution:** Either include those fields in the `Job` interface (since `GET /api/v1/admin/jobs` already does `select("*")`) and populate them in `openEditForm(job)`, or fetch `GET /api/v1/admin/jobs/${job.id}` before opening the edit form.

---

### 5. Standardize API Base URL Resolution Across All Admin Pages
- **Blocks Deployment:** Yes
- **Exact Files:**
  - `next-rojgar-frontend/app/admin/jobs/page.tsx` (lines 76–78)
  - `next-rojgar-frontend/app/admin/results/page.tsx` (lines 9–10)
  - `next-rojgar-frontend/app/admin/admit-cards/page.tsx` (lines 9–10)
  - `next-rojgar-frontend/app/admin/answer-keys/page.tsx` (lines 9–10)
- **Problem:** These 4 pages bypass `getApiBaseUrl()` from `next-rojgar-frontend/lib/api.ts`, ignore `NEXT_PUBLIC_API_URL`, and do not normalize missing `/api/v1` suffixes.
- **Why It Matters:** If `NEXT_PUBLIC_API_BASE_URL` is not set in Vercel (or lacks `/api/v1`), admin CRUD pages will silently call `http://localhost:5000/api/v1` or fail in production.
- **Recommended Solution:** Import and use `getApiBaseUrl()` from `@/lib/api` in all 4 admin CRUD pages.

---

### 6. Sanitize PostgREST `.or()` Search Input (Filter Injection)
- **Blocks Deployment:** Yes
- **Exact File:** `next-rojgar-backend/src/routes/public-jobs.routes.ts` (lines 25–30)
- **Problem:** `search` is interpolated directly into `.or(\`title.ilike.%${search}%,organization.ilike.%${search}%,department.ilike.%${search}%\`)` without escaping PostgREST syntax characters.
- **Why It Matters:** Crafted `search` query parameters containing `,`, `(`, `)`, or `.` can alter the PostgREST filter expression.
- **Recommended Solution:** Strip or sanitize PostgREST reserved filter characters (`,`, `(`, `)`, `.`) from `search` before building the `.or(...)` filter string.

---

### 7. Protect `/admin/*` Routes & Fix Missing Auth Checks/Redirects
- **Blocks Deployment:** Yes
- **Exact Files:**
  - `next-rojgar-frontend/app/admin/settings/page.tsx`
  - `next-rojgar-frontend/app/admin/dashboard/page.tsx` (lines 71–75)
  - `next-rojgar-frontend/middleware.ts` (missing)
- **Problem:**
  - `app/admin/settings/page.tsx` performs no authentication check at all.
  - `app/admin/dashboard/page.tsx` sets an error message instead of redirecting to `/admin/login` when `session` is missing.
  - There is no Next.js `middleware.ts` to refresh Supabase SSR cookies or block unauthenticated requests to `/admin/*` before rendering client components.
- **Why It Matters:** Unauthenticated users can view `/admin/settings` and the client shell of `/admin/*` pages.
- **Recommended Solution:**
  - Add session + `/admin/me` verification and redirect to `/admin/login` in `/admin/settings` and `/admin/dashboard`.
  - Add `next-rojgar-frontend/middleware.ts` using `@supabase/ssr` to refresh sessions and redirect unauthenticated requests on `/admin/*` (excluding `/admin/login`) to `/admin/login`.

---

## High / Medium Priority Security & Reliability Fixes

### 8. Add Security Headers (`helmet`) and Rate Limiting (`express-rate-limit`)
- **Blocks Deployment:** Recommended before demo/production
- **Exact Files:** `next-rojgar-backend/src/app.ts`, `next-rojgar-backend/package.json`
- **Problem:** No `helmet` security headers (`X-Powered-By: Express` is exposed) and no rate limiting on public or admin routes.
- **Why It Matters:** Leaves the backend unprotected against brute-force attacks, scraping, and basic request floods.
- **Recommended Solution:** Install and configure `helmet()` (or `app.disable("x-powered-by")`) and `express-rate-limit` (stricter limits on `/api/v1/admin/*`).

---

### 9. Validate External URL Schemes (`http:` / `https:` Only)
- **Blocks Deployment:** Recommended
- **Exact Files:**
  - `next-rojgar-backend/src/routes/jobs.routes.ts`
  - `next-rojgar-backend/src/routes/admit-cards.routes.ts`
  - `next-rojgar-backend/src/routes/results.routes.ts`
  - `next-rojgar-backend/src/routes/answer-keys.routes.ts`
- **Problem:** `official_url`, `official_notification_url`, and `official_application_url` are accepted without checking URL protocol/format.
- **Why It Matters:** Malformed or `javascript:` URLs could be saved and rendered as clickable `<a href>` links on the frontend.
- **Recommended Solution:** Validate URL fields using Zod (`z.string().url()`) or `new URL()` and explicitly require `protocol === "http:" || protocol === "https:"`.

---

### 10. Use Zod Consistently for Request Validation
- **Blocks Deployment:** Recommended
- **Exact Files:** `next-rojgar-backend/src/routes/*.routes.ts`
- **Problem:** `zod` (`^4.6.7`) is listed in `package.json`, but is never imported or used. `POST` and `PATCH` handlers in `jobs.routes.ts` copy optional/editable fields without type or empty-string validation.
- **Why It Matters:** Invalid payloads (e.g., non-string `title`, empty `slug` on `PATCH`) can bypass manual checks and cause unexpected database errors.
- **Recommended Solution:** Define Zod schemas for create/update payloads and return structured `400` validation errors.

---

### 11. Stop Returning Raw Database Error Messages in `results.routes.ts`
- **Blocks Deployment:** Recommended
- **Exact File:** `next-rojgar-backend/src/routes/results.routes.ts` (lines 53, 84, 202, 244, 385, 438)
- **Problem:** `500` responses include `error.message` directly from Supabase/PostgreSQL.
- **Why It Matters:** Leaks internal database schema/query details to clients.
- **Recommended Solution:** Log `error.message` on the server and return a generic `"Failed to ..."` message to the client (matching the other route files).

---

### 12. Add UUID Validation to Public `:id` Endpoints
- **Blocks Deployment:** Optional (Recommended)
- **Exact Files:**
  - `next-rojgar-backend/src/routes/public-admit-cards.routes.ts` (lines 98–157)
  - `next-rojgar-backend/src/routes/public-results.routes.ts` (lines 98–157)
  - `next-rojgar-backend/src/routes/public-answer-keys.routes.ts` (lines 98–157)
- **Problem:** Non-UUID `:id` values are passed straight to PostgreSQL, triggering a `22P02` error and returning HTTP `500` instead of `400`.
- **Why It Matters:** Produces noisy `500` errors on invalid/bot URLs.
- **Recommended Solution:** Validate `id` against a UUID regex and return `400` before querying Supabase.

---

## Frontend UX, Config & SEO Fixes

### 13. Fix Broken Retry Button on Page 1
- **Blocks Deployment:** Optional
- **Exact Files:**
  - `next-rojgar-frontend/app/jobs/page.tsx` (line 168)
  - `next-rojgar-frontend/app/results/page.tsx` (line 161)
  - `next-rojgar-frontend/app/admit-card/page.tsx` (line 161)
- **Problem:** The "Retry" button on API error calls `setPage(1)`, which does not trigger `useEffect` if `page` is already `1`.
- **Why It Matters:** Users cannot retry a failed initial load without refreshing the whole browser tab.
- **Recommended Solution:** Call the fetch function directly or add a `retryCount` state counter to the `useEffect` dependency array.

---

### 14. Add Frontend `.env.example` & Fix `.gitignore`
- **Blocks Deployment:** Optional (Recommended)
- **Exact Files:**
  - `next-rojgar-frontend/.env.example` (create)
  - `next-rojgar-frontend/.gitignore` (line 34)
- **Problem:** `next-rojgar-frontend` has no `.env.example`, and `.gitignore` has `.env*` without `!.env.example`.
- **Why It Matters:** Makes cloud deployment and onboarding error-prone.
- **Recommended Solution:** Add `!.env.example` to `.gitignore` and create `.env.example` documenting `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

---

### 15. Fix `NEXT_PUBLIC_SITE_URL` Fallback Consistency & `tsconfig.json` Typo
- **Blocks Deployment:** Optional
- **Exact Files:**
  - `next-rojgar-frontend/config/site.ts` (line 5)
  - `next-rojgar-frontend/tsconfig.json` (line 32)
- **Problem:**
  - `config/site.ts` falls back to `http://localhost:3000` (affecting `metadataBase`), while `robots.ts` and `sitemap.ts` fall back to `https://nextrojgar.in`.
  - `tsconfig.json` has a typo `"app/admin/login/page.txs"` in `include`.
- **Recommended Solution:** Align the fallback URL (or require `NEXT_PUBLIC_SITE_URL` in Vercel) and remove `"app/admin/login/page.txs"` from `tsconfig.json`.

---

### 16. Add Missing Logout Buttons & Contact Form Note
- **Blocks Deployment:** Optional
- **Exact Files:**
  - `next-rojgar-frontend/app/admin/answer-keys/page.tsx`
  - `next-rojgar-frontend/app/admin/applications/page.tsx`
  - `next-rojgar-frontend/app/admin/users/page.tsx`
  - `next-rojgar-frontend/app/contact/page.tsx` (lines 13–26)
- **Problem:**
  - Three admin pages lack a Logout button.
  - `/contact` form submission is simulated with `setTimeout` and does not send messages anywhere.
- **Recommended Solution:** Add consistent admin navigation/logout across all `/admin/*` pages, and either wire `/contact` to a real email/API endpoint or disclose/replace it with direct contact details before the client demo.

---

### 17. Improve SEO for Job Detail Pages & Sitemap
- **Blocks Deployment:** Optional (Post-demo)
- **Exact Files:**
  - `next-rojgar-frontend/app/sitemap.ts`
  - `next-rojgar-frontend/app/jobs/[slug]/page.tsx`
- **Problem:** `sitemap.ts` only outputs 12 static routes, and `jobs/[slug]/page.tsx` is a `"use client"` component without dynamic `generateMetadata`.
- **Why It Matters:** Individual job postings are not listed in `sitemap.xml` and lack per-job OpenGraph/SEO titles.
- **Recommended Solution:** Fetch published job slugs in `sitemap.ts` and convert `jobs/[slug]/page.tsx` to a Server Component (with `generateMetadata`) wrapping a client view if needed.

---

## Manual Supabase Dashboard Verification (Required Before Demo)

Because no `.sql` migration files exist in the repository, verify the following directly in the **Supabase Dashboard**:
1. **Row Level Security (RLS):** Confirm RLS is enabled on `recruitments`, `recruitment_updates`, and `admin_users`.
2. **RLS Policies:**
   - `anon` can only `SELECT` rows where `status = 'published'` on `recruitments` and `recruitment_updates`, and cannot read `admin_users` or perform `INSERT`/`UPDATE`/`DELETE`.
   - Only users present in `admin_users` can `SELECT` drafts/archived rows or `INSERT`/`UPDATE` on `recruitments` and `recruitment_updates`.
3. **Constraints & Indexes:** Confirm `recruitments.slug` has a `UNIQUE` constraint and foreign key `recruitment_updates.recruitment_id -> recruitments.id` exists.
4. **Auth Settings:** Add your production Vercel URL to **Authentication -> URL Configuration (Site URL & Redirect URLs)** and disable public sign-ups if only admins should authenticate.
