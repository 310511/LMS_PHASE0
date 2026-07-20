import { createClient, SupabaseClient } from '@supabase/supabase-js';
import ws from 'ws';

let supabase: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (supabase) return supabase;

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set');
  }

  supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    realtime: { transport: ws as unknown as typeof WebSocket },
  });

  return supabase;
}

export interface FacultyRow {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface ContentRow {
  id: number;
  faculty_id: number;
  title: string;
  body: string;
  link_url: string | null;
  file_path: string | null;
  file_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface ContentWithFaculty extends ContentRow {
  faculty_name: string;
  faculty_email: string;
}

type ContentWithJoin = ContentRow & {
  faculty: { name: string; email: string } | { name: string; email: string }[] | null;
};

function normalizeFaculty(
  faculty: ContentWithJoin['faculty']
): { name: string; email: string } | null {
  if (!faculty) return null;
  if (Array.isArray(faculty)) return faculty[0] ?? null;
  return faculty;
}

export function mapContent(row: ContentWithJoin): ContentWithFaculty {
  const faculty = normalizeFaculty(row.faculty);
  return {
    id: row.id,
    faculty_id: row.faculty_id,
    title: row.title,
    body: row.body,
    link_url: row.link_url,
    file_path: row.file_path,
    file_name: row.file_name,
    created_at: row.created_at,
    updated_at: row.updated_at,
    faculty_name: faculty?.name ?? '',
    faculty_email: faculty?.email ?? '',
  };
}

export const CONTENT_SELECT = `
  id,
  faculty_id,
  title,
  body,
  link_url,
  file_path,
  file_name,
  created_at,
  updated_at,
  faculty:faculty_id (name, email)
`;
