import { supabase } from './lib/supabase';
import type { Content, Profile } from './types';
import { clearSessionIfAuthError } from './lib/authErrors';

const CONTENT_SELECT = `
  id,
  faculty_id,
  title,
  body,
  link_url,
  file_path,
  file_name,
  created_at,
  updated_at,
  profiles:faculty_id (name, email)
`;

type ContentRow = {
  id: number;
  faculty_id: string;
  title: string;
  body: string;
  link_url: string | null;
  file_path: string | null;
  file_name: string | null;
  created_at: string;
  updated_at: string;
  profiles: { name: string; email: string } | { name: string; email: string }[] | null;
};

function mapContent(row: ContentRow): Content {
  const p = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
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
    faculty_name: p?.name ?? '',
    faculty_email: p?.email ?? '',
  };
}

async function throwIfError(error: { message: string } | null) {
  if (!error) return;
  await clearSessionIfAuthError(error.message);
  throw new Error(error.message);
}

export async function fetchContent(params?: {
  q?: string;
  faculty?: string;
}): Promise<Content[]> {
  let query = supabase.from('content').select(CONTENT_SELECT).order('created_at', { ascending: false });

  if (params?.q?.trim()) {
    const term = `%${params.q.trim()}%`;
    query = query.or(`title.ilike.${term},body.ilike.${term}`);
  }

  if (params?.faculty?.trim()) {
    const { data: matches, error } = await supabase
      .from('profiles')
      .select('id')
      .ilike('name', `%${params.faculty.trim()}%`);

    throwIfError(error);
    const ids = matches?.map((m) => m.id) ?? [];
    if (ids.length === 0) return [];
    query = query.in('faculty_id', ids);
  }

  const { data, error } = await query;
  throwIfError(error);
  return (data ?? []).map((row) => mapContent(row as ContentRow));
}

export async function fetchContentById(id: number): Promise<Content> {
  const { data, error } = await supabase
    .from('content')
    .select(CONTENT_SELECT)
    .eq('id', id)
    .maybeSingle();

  throwIfError(error);
  if (!data) throw new Error('Content not found');
  return mapContent(data as ContentRow);
}

export async function uploadFile(
  file: File,
  userId: string
): Promise<{ filePath: string; fileName: string }> {
  const ext = file.name.includes('.') ? file.name.slice(file.name.lastIndexOf('.')) : '';
  const key = `${userId}/${Date.now()}-${Math.round(Math.random() * 1e9)}${ext.toLowerCase()}`;

  const { error } = await supabase.storage.from('uploads').upload(key, file, {
    upsert: false,
    contentType: file.type,
  });

  throwIfError(error);

  // Store storage key (not public URL) so RLS controls access
  return { filePath: key, fileName: file.name };
}

export async function createContent(
  userId: string,
  data: {
    title: string;
    body: string;
    linkUrl?: string;
    filePath?: string;
    fileName?: string;
  }
): Promise<Content> {
  const { data: created, error } = await supabase
    .from('content')
    .insert({
      faculty_id: userId,
      title: data.title.trim(),
      body: data.body?.trim() || '',
      link_url: data.linkUrl?.trim() || null,
      file_path: data.filePath || null,
      file_name: data.fileName || null,
    })
    .select(CONTENT_SELECT)
    .single();

  throwIfError(error);
  return mapContent(created as ContentRow);
}

export async function updateContent(
  id: number,
  data: {
    title: string;
    body: string;
    linkUrl?: string;
    filePath?: string;
    fileName?: string;
    removeFile?: boolean;
    existingFilePath?: string | null;
  }
): Promise<Content> {
  const updates: Record<string, unknown> = {
    title: data.title.trim(),
    body: data.body?.trim() || '',
    link_url: data.linkUrl?.trim() || null,
    updated_at: new Date().toISOString(),
  };

  if (data.removeFile) {
    if (data.existingFilePath) {
      await deleteStorageFile(data.existingFilePath);
    }
    updates.file_path = null;
    updates.file_name = null;
  } else if (data.filePath) {
    if (data.existingFilePath && data.existingFilePath !== data.filePath) {
      await deleteStorageFile(data.existingFilePath);
    }
    updates.file_path = data.filePath;
    updates.file_name = data.fileName || null;
  }

  const { data: updated, error } = await supabase
    .from('content')
    .update(updates)
    .eq('id', id)
    .select(CONTENT_SELECT)
    .single();

  throwIfError(error);
  return mapContent(updated as ContentRow);
}

export async function deleteContent(id: number, filePath?: string | null): Promise<void> {
  if (filePath) {
    await deleteStorageFile(filePath);
  }
  const { error } = await supabase.from('content').delete().eq('id', id);
  throwIfError(error);
}

function parseStorageKey(filePath: string): string {
  const markers = [
    '/storage/v1/object/public/uploads/',
    '/storage/v1/object/sign/uploads/',
    '/storage/v1/object/authenticated/uploads/',
  ];
  for (const marker of markers) {
    const idx = filePath.indexOf(marker);
    if (idx !== -1) {
      return decodeURIComponent(filePath.slice(idx + marker.length).split('?')[0]);
    }
  }
  return filePath.replace(/^\/?uploads\//, '');
}

async function deleteStorageFile(filePath: string) {
  const key = parseStorageKey(filePath);
  await supabase.storage.from('uploads').remove([key]);
}

export async function getSignedFileUrl(filePath: string | null): Promise<string | null> {
  if (!filePath) return null;
  const key = parseStorageKey(filePath);
  const { data, error } = await supabase.storage.from('uploads').createSignedUrl(key, 3600);
  if (error) throw new Error(error.message);
  return data.signedUrl;
}

export async function downloadStorageFile(filePath: string): Promise<Blob> {
  const key = parseStorageKey(filePath);
  const { data, error } = await supabase.storage.from('uploads').download(key);
  if (error) throw new Error(error.message);
  return data;
}

export async function fetchAllProfiles(): Promise<Profile[]> {
  const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
  throwIfError(error);
  return (data ?? []) as Profile[];
}

export async function updateProfileRole(userId: string, role: Profile['role']): Promise<void> {
  const { error } = await supabase.from('profiles').update({ role }).eq('id', userId);
  throwIfError(error);
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString.includes('T') ? dateString : dateString + 'Z');
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '…';
}


export function canManageContent(
  profile: { id: string; role: string } | null,
  content: { faculty_id: string }
): boolean {
  if (!profile) return false;
  return profile.id === content.faculty_id || profile.role === 'admin';
}
