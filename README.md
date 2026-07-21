# Faculty Content Portal

Internal faculty portal for sharing notes, announcements, and resources. Built with React, Supabase Auth, Row Level Security (RBAC), and Docker.

## Tech Stack

- **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS v4
- **Backend / data:** Supabase (PostgreSQL, Auth, Storage, RLS)
- **Deployment:** Docker (nginx serving static build)

## Features

- Email/password authentication via Supabase Auth
- Role-based access: `faculty` and `admin`
- Content feed with search/filter, uploads, edit/delete (owner or admin)
- Admin panel: manage user roles and delete any content
- RLS policies enforce access at the database layer

---

## Prerequisites

- Node.js 20+
- A [Supabase](https://supabase.com) project
- Docker & Docker Compose (for containerized deployment)

---

## 1. Supabase setup

### Run migrations

1. Open **Supabase Dashboard → SQL Editor**
2. Run the migration file: `supabase/migrations/001_auth_rbac.sql`

   Or with the [Supabase CLI](https://supabase.com/docs/guides/cli):

   ```bash
   supabase link --project-ref YOUR_PROJECT_REF
   supabase db push
   ```

### Storage bucket

Create a **public** bucket named `uploads` in **Storage** (if not already created).

### Auth settings

In **Authentication → Providers**, ensure **Email** is enabled. For demos, you can disable email confirmation under **Authentication → Settings → Email confirmations**.

### Environment variables

Copy examples and fill in values from **Project Settings → API**:

```bash
cp .env.example .env
cp client/.env.example client/.env.local
```

| Variable | Where used | Description |
|----------|------------|-------------|
| `VITE_SUPABASE_URL` | Client / Docker build | Project URL |
| `VITE_SUPABASE_ANON_KEY` | Client / Docker build | Publishable (anon) key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only (optional legacy) | Not used by the SPA |

> **Important:** Vite bakes `VITE_*` variables into the JS bundle at **build time**. Changing Supabase keys requires rebuilding the app (`npm run build` or `docker compose up --build`), not just restarting the container.

### Create an admin user

1. Sign up through the app (or Supabase Auth dashboard)
2. Promote to admin in SQL Editor:

   ```sql
   UPDATE profiles SET role = 'admin' WHERE email = 'you@university.edu';
   ```

---

## 2. Local development

```bash
npm run install:all
```

Set `client/.env.local`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Start the dev server:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

---

## 3. Docker deployment

Ensure root `.env` contains:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Build and run:

```bash
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000).

To rebuild after changing Supabase keys:

```bash
docker compose up --build
```

---

## Project structure

```
├── client/                    # React SPA
│   └── src/
│       ├── lib/auth.ts        # signUp, signIn, signOut, getSession
│       ├── lib/supabase.ts    # Supabase browser client
│       ├── context/AuthContext.tsx
│       └── pages/             # Login, Signup, Admin, Feed, etc.
├── supabase/migrations/       # SQL migrations (RLS, profiles, triggers)
├── Dockerfile                 # Multi-stage: Vite build → nginx
├── docker-compose.yml
└── nginx.conf                 # SPA fallback routing
```

---

## RBAC summary

| Action | faculty | admin |
|--------|---------|-------|
| View content feed | ✓ | ✓ |
| Create content | ✓ (own) | ✓ (own) |
| Edit/delete content | own only | own + any |
| View all profiles | own only | all |
| Change user roles | ✗ | ✓ |
| Admin panel | ✗ | ✓ |

RLS policies in `supabase/migrations/001_auth_rbac.sql` are the source of truth; UI checks are a convenience layer.

---

## Legacy Express server

The `/server` directory contains an optional Express API from an earlier prototype. The SPA now talks to Supabase directly. Use `npm run dev:full` only if you need the legacy server for reference.
