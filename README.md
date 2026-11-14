# NextRojgar — Government Job Portal & Admin Dashboard

NextRojgar is a modern, responsive, high-reliability web platform designed for government recruitment notifications, exam results, admit cards, answer keys, admission updates, syllabus guides, and utility tools for job seekers across India.

The platform is architected into two integrated layers:
1. **Public Web Portal (`next-rojgar-frontend`)**: A fast, SEO-optimized Next.js application for job seekers to browse verified recruitment notices and track updates.
2. **Backend API & Admin System (`next-rojgar-backend`)**: An Express 5 + TypeScript REST API integrated with Supabase PostgreSQL and Supabase Auth for content management and RBAC.

---

## Architecture Overview

```
                      +-----------------------------+
                      |   Public Website Visitor    |
                      +--------------+--------------+
                                     |
                                     v
                      +-----------------------------+
                      |     Next.js 16 Frontend     |
                      | (Tailwind CSS, Turbopack)   |
                      |  Port: 3000 / Vercel Edge   |
                      +--------------+--------------+
                                     |
                     HTTP / REST API | (JSON)
                                     v
                      +-----------------------------+
                      |      Express 5 Backend      |
                      |  (TypeScript, CORS, Zod)    |
                      |    Port: 5000 / Render      |
                      +--------------+--------------+
                                     |
            PostgREST Queries & Auth | Bearer Token Verification
                                     v
                      +-----------------------------+
                      |    Supabase Cloud Service   |
                      |  - PostgreSQL Database      |
                      |  - Row Level Security (RLS) |
                      |  - Supabase GoTrue Auth     |
                      +-----------------------------+
```

### Key Technical Stack

- **Frontend**: Next.js 16 (Turbopack, App Router), React 19, TypeScript, Tailwind CSS, Lucide React icons.
- **Backend**: Node.js, Express 5, TypeScript (`tsc`), CORS, Zod validation, `dotenv`.
- **Database & Auth**: Supabase PostgreSQL with Row Level Security (RLS), Supabase Auth (`@supabase/supabase-js`, `@supabase/ssr`).

---

## Directory Structure

```
next-rojgar/
├── next-rojgar-frontend/          # Next.js App Router client & admin UI
│   ├── app/                       # Public routes and /admin route tree
│   │   ├── (public)/              # /jobs, /admit-card, /results, /answer-key, etc.
│   │   ├── admin/                 # /admin/login, /admin/dashboard, CRUD pages
│   │   ├── robots.ts              # SEO crawler directives
│   │   └── sitemap.ts             # Dynamic sitemap generator
│   ├── components/                # Reusable UI & section components
│   ├── config/                    # Site metadata & navigation configuration
│   └── lib/                       # API clients, Supabase browser client, utilities
│
├── next-rojgar-backend/           # Express 5 REST API server
│   ├── src/
│   │   ├── config/                # Supabase server client
│   │   ├── middleware/            # requireAdmin authentication middleware
│   │   ├── routes/                # Public & admin route controllers
│   │   ├── app.ts                 # Express application & route registration
│   │   └── server.ts              # Server bootstrap & listener
│   ├── test-api.js                # Core API verification suite (19 tests)
│   └── test-edge-cases.js         # Pagination & search edge case suite (10 tests)
│
├── PROJECT_STATUS.md              # Detailed verification status & audit report
└── README.md                      # This comprehensive documentation
```

---

## Environment Variables Configuration

> [!CAUTION]
> Never commit actual credentials, service-role keys, or access tokens to version control. Use `.env.example` as a template.

### 1. Backend (`next-rojgar-backend/.env`)

| Variable | Description | Example / Default |
|---|---|---|
| `PORT` | Listening port for Express | `5000` |
| `NODE_ENV` | Runtime environment | `development` or `production` |
| `SUPABASE_URL` | Supabase project URL | `https://your-project-id.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase anon/publishable key | `sb_publishable_...` |

### 2. Frontend (`next-rojgar-frontend/.env.local`)

| Variable | Description | Example / Default |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Base endpoint for backend API | `http://localhost:5000/api/v1` (local) or `https://api.yourdomain.com/api/v1` (prod) |
| `NEXT_PUBLIC_API_URL` | Base host URL for backend | `http://localhost:5000` (local) or `https://api.yourdomain.com` (prod) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | `https://your-project-id.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase anon/publishable key | `sb_publishable_...` |

---

## Local Development Setup

### Prerequisites
- Node.js (v20.x or v22.x LTS recommended)
- npm (v10+)
- Active Supabase project

### Step 1: Install Dependencies

```bash
# In the backend directory
cd next-rojgar-backend
npm install

# In the frontend directory
cd ../next-rojgar-frontend
npm install
```

### Step 2: Configure Environment Files

Create `next-rojgar-backend/.env` and `next-rojgar-frontend/.env.local` using the examples above.

### Step 3: Start Development Servers

Run backend and frontend in separate terminals:

```bash
# Terminal 1: Backend (starts on port 5000)
cd next-rojgar-backend
npm run dev

# Terminal 2: Frontend (starts on port 3000)
cd next-rojgar-frontend
npm run dev
```

Visit `http://localhost:3000` to browse the portal.

---

## Production Build & Start Commands

### Backend (`next-rojgar-backend`)

```bash
# Typecheck
npm run typecheck

# Compile TypeScript to dist/
npm run build

# Start production server
npm run start
```

### Frontend (`next-rojgar-frontend`)

```bash
# Typecheck
npx tsc --noEmit

# Build production bundle with Turbopack
npm run build

# Start production Next.js server
npm run start
```

---

## Database Architecture & Supabase Setup

The backend interfaces with two primary PostgreSQL tables in Supabase:

### 1. `recruitments`
Stores government job notifications.
- `id`: UUID (Primary Key)
- `title`: Job / Notification title (e.g., "UPSSSC RO ARO")
- `slug`: URL slug for public routing (`/jobs/[slug]`)
- `department`: Department name (e.g., "Revenue Department")
- `organization`: Recruiting body (e.g., "UPSSSC")
- `description`: Full details and responsibilities
- `qualification`: Minimum educational criteria
- `total_vacancies`: Number of openings (integer)
- `application_start`: Timestamp
- `application_end`: Timestamp
- `official_notification_url`: External link to official PDF
- `official_application_url`: External link to portal application
- `status`: `'draft'` | `'published'` | `'archived'`
- `created_by`: Admin user UUID
- `created_at`, `updated_at`: Timestamps

### 2. `recruitment_updates`
Polymorphic announcements associated with recruitments.
- `id`: UUID (Primary Key)
- `recruitment_id`: UUID (Foreign Key to `recruitments.id`)
- `update_type`: `'admit_card'` | `'result'` | `'answer_key'` | `'admission'`
- `title`: Update title
- `description`: Additional instructions
- `official_url`: Direct download link for admit card, result PDF, or answer key
- `status`: `'draft'` | `'published'` | `'archived'`
- `is_trending`: Boolean flag for home highlights
- `published_at`: Timestamp
- `created_by`, `created_at`, `updated_at`: Metadata

### 3. `admin_users`
Access control table for authorized administrators:
- `user_id`: UUID matching `auth.users.id` in Supabase Auth.

---

## Authentication & Security Notes

- **Zero Secret Exposure**: Frontend client bundles only contain the Supabase publishable/anon key.
- **Per-Request Token Verification**: When an administrator executes an action, the frontend sends `Authorization: Bearer <access_token>`.
- **RBAC**: The backend's `requireAdmin` middleware verifies the JWT against Supabase GoTrue Auth, confirms the user exists in `admin_users`, and only then grants administrative privileges.
- **Row Level Security (RLS)**: Public anon queries can only read records where `status = 'published'`. Draft and archived records are strictly inaccessible without administrative session tokens.

---

## API Endpoints Reference

### Public Endpoints (`/api/v1`)
- `GET /health` — Service health check
- `GET /jobs` — Query published jobs (supports `search`, `department`, `organization`, `page`, `limit`)
- `GET /jobs/:slug` — Single job details + joined announcements
- `GET /admit-cards` — Query published admit cards
- `GET /results` — Query published exam results
- `GET /answer-keys` — Query published answer keys
- `GET /admissions` — Query admission notifications
- `GET /updates` — Unified reverse-chronological feed

### Protected Admin Endpoints (`/api/v1/admin/*` — Requires Bearer Token)
- `GET /admin/me` — Authenticated administrator identity
- `GET /admin/dashboard/stats` — Metrics for jobs, admit cards, results, answer keys
- `GET /admin/jobs` & `POST /admin/jobs` — Jobs management
- `PATCH /admin/jobs/:id` & `DELETE /admin/jobs/:id` — Update/delete job
- `GET /admin/admit-cards` & `POST /admin/admit-cards` — Admit cards management
- `GET /admin/results` & `POST /admin/results` — Results management
- `GET /admin/answer-keys` & `POST /admin/answer-keys` — Answer keys management

---

## Production Deployment Guides

### 1. Backend Deployment (Render / Railway)

1. Connect your repository (`vishal-kt/next-rojgar`).
2. Set the **Root Directory** to `next-rojgar-backend`.
3. Configure **Build Command**:
   ```bash
   npm install && npm run build
   ```
4. Configure **Start Command**:
   ```bash
   npm run start
   ```
5. Add Environment Variables:
   - `PORT`: `5000` (or leave default assigned by platform)
   - `NODE_ENV`: `production`
   - `SUPABASE_URL`: `https://<your-project>.supabase.co`
   - `SUPABASE_PUBLISHABLE_KEY`: `<your-supabase-publishable-key>`
6. Set up CORS in `src/app.ts` if restricting origins to your custom domain.

### 2. Frontend Deployment (Vercel)

1. Connect your repository (`vishal-kt/next-rojgar`).
2. Set the **Root Directory** to `next-rojgar-frontend`.
3. Framework Preset: **Next.js**.
4. Configure Environment Variables:
   - `NEXT_PUBLIC_API_BASE_URL`: `https://<your-backend-domain>/api/v1`
   - `NEXT_PUBLIC_API_URL`: `https://<your-backend-domain>`
   - `NEXT_PUBLIC_SUPABASE_URL`: `https://<your-project>.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: `<your-supabase-publishable-key>`
5. Deploy.

---

## Automated Verification Suite

Run automated verification from `next-rojgar-backend`:

```bash
# Run core 19-point API verification suite
node test-api.js

# Run edge-case verification suite (pagination, search, filtering, range handling)
node test-edge-cases.js
```

Verify frontend routes:

```bash
# Run 16-route HTTP status check
node test-frontend-routes.js
```
