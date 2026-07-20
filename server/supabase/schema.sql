-- Faculty Content Portal — run in Supabase SQL Editor
-- Dashboard → SQL → New query → paste & run

CREATE TABLE IF NOT EXISTS faculty (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS content (
  id BIGSERIAL PRIMARY KEY,
  faculty_id BIGINT NOT NULL REFERENCES faculty(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  link_url TEXT,
  file_path TEXT,
  file_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_content_created_at ON content(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_content_faculty_id ON content(faculty_id);

-- Storage bucket (create via Dashboard → Storage → New bucket)
-- Name: uploads | Public: yes | File size limit: 10 MB
--
-- Or run (requires storage extension):
-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('uploads', 'uploads', true)
-- ON CONFLICT (id) DO NOTHING;
