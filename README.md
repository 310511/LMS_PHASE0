# Faculty Content Portal

An internal web app for faculty members to upload and browse shared content — notes, announcements, and resources. Built as a lightweight prototype for stakeholder demos.

## Tech Stack

- **Frontend:** React 19 + TypeScript (Vite), Tailwind CSS v4
- **Backend:** Node.js + Express
- **Database:** [Supabase](https://supabase.com) (PostgreSQL)
- **File storage:** Supabase Storage

## Features

- Simple faculty identification (name + email, stored in browser localStorage)
- Upload form with title, body, optional external link, and file attachment
- Reverse-chronological content feed with search/filter
- Individual content detail pages
- Edit and delete own uploads only

## Prerequisites

- [Node.js](https://nodejs.org/) 18 or later
- npm
- A free [Supabase](https://supabase.com) project

## Setup

### 1. Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run the schema in `server/supabase/schema.sql`.
3. Open **Storage** → **New bucket**:
   - Name: `uploads`
   - Public bucket: **on**
   - File size limit: 10 MB (optional)
4. Copy credentials from **Project Settings → API**:
   - Project URL → `SUPABASE_URL`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (keep secret, server-only)

### 2. Environment variables

```bash
cp server/.env.example server/.env
```

Fill in your Supabase URL and service role key in `server/.env`.

### 3. Install and run

```bash
npm run install:all
npm run dev
```

- API: `http://localhost:3001`
- Frontend: `http://localhost:5173`

Enter your name and email on first visit to identify yourself.

## Project Structure

```
├── client/                 # React frontend
├── server/                 # Express backend
│   ├── src/
│   │   ├── routes/         # API route handlers
│   │   ├── supabase.ts     # Supabase client
│   │   └── storage.ts      # Supabase Storage helpers
│   └── supabase/
│       └── schema.sql      # Database tables
└── package.json
```

## API Routes

| Method | Route              | Description                    |
|--------|--------------------|--------------------------------|
| POST   | `/api/faculty`     | Register or retrieve faculty   |
| GET    | `/api/content`     | List all content (with filters)|
| GET    | `/api/content/:id` | Get single content item        |
| POST   | `/api/content`     | Create new content             |
| PUT    | `/api/content/:id` | Update content (owner only)    |
| DELETE | `/api/content/:id` | Delete content (owner only)    |
| POST   | `/api/upload`      | Upload a file attachment       |

## Data Model

**Faculty:** `id`, `name`, `email`, `created_at`

**Content:** `id`, `faculty_id`, `title`, `body`, `link_url`, `file_path`, `file_name`, `created_at`, `updated_at`

## Notes

- No authentication system — faculty identity is self-reported and stored locally. Suitable for internal demos only.
- Uploaded files are limited to PDF, Word documents, and images (max 10 MB).
- The server uses the Supabase **service role key** — never expose it to the frontend.

---

## Deployment

With Supabase handling the database and file storage, both the frontend and API can deploy to free tiers on Vercel, Netlify, or Render — no persistent disk needed.

### Architecture

```
┌─────────────────┐     HTTPS      ┌─────────────────┐     HTTPS     ┌─────────────┐
│ Vercel / Netlify│ ─────────────► │  Express API    │ ────────────► │  Supabase   │
│ (React static)  │  VITE_API_URL  │ Vercel / Render │  service key  │ DB + Storage│
└─────────────────┘                └─────────────────┘               └─────────────┘
```

### Step 1 — Supabase (production)

Use the same Supabase project or create a separate production project. Run `schema.sql` and create the `uploads` bucket.

### Step 2 — Deploy the API

**Option A — Vercel (recommended)**

1. Import the repo on [Vercel](https://vercel.com).
2. Set **Root Directory** to `server`.
3. Add environment variables:

   | Variable | Value |
   |----------|-------|
   | `SUPABASE_URL` | Your Supabase project URL |
   | `SUPABASE_SERVICE_ROLE_KEY` | Service role key |
   | `SUPABASE_STORAGE_BUCKET` | `uploads` |
   | `CLIENT_ORIGIN` | Your frontend URL (set after Step 3) |

**Option B — Render**

1. Connect the repo and use the included `render.yaml` blueprint, or create a Web Service with root directory `server`.
2. Add the same environment variables as above.

Note your API URL, e.g. `https://faculty-portal-api.vercel.app`.

### Step 3 — Deploy the frontend

**Vercel:** Root directory `client`, set `VITE_API_URL` to your API URL.

**Netlify:** Uses `netlify.toml` automatically; set `VITE_API_URL` in site environment variables.

### Step 4 — Link frontend and backend

Update `CLIENT_ORIGIN` on the API to your frontend URL (comma-separated for preview + production URLs).

### Local production test

```bash
# Terminal 1 — API (with server/.env configured)
cd server && npm start

# Terminal 2 — frontend
cd client
echo "VITE_API_URL=http://localhost:3001" > .env.local
npm run dev
```
