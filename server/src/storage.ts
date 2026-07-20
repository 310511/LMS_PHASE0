import { getSupabase } from './supabase.js';

const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || 'uploads';

export function getStorageBucket(): string {
  return BUCKET;
}

/** Extract object key from a Supabase public URL or legacy /uploads/ path. */
export function getStorageKey(filePath: string | null): string | null {
  if (!filePath) return null;

  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const markerIndex = filePath.indexOf(marker);
  if (markerIndex !== -1) {
    return decodeURIComponent(filePath.slice(markerIndex + marker.length));
  }

  if (filePath.startsWith('/uploads/')) {
    return filePath.slice('/uploads/'.length);
  }

  return filePath.replace(/^\/?uploads\//, '');
}

export async function uploadToStorage(
  buffer: Buffer,
  originalName: string,
  contentType: string
): Promise<{ filePath: string; fileName: string }> {
  const supabase = getSupabase();
  const ext = originalName.includes('.') ? originalName.slice(originalName.lastIndexOf('.')) : '';
  const key = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext.toLowerCase()}`;

  const { error } = await supabase.storage.from(BUCKET).upload(key, buffer, {
    contentType,
    upsert: false,
  });

  if (error) {
    throw new Error(error.message);
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(key);

  return {
    filePath: data.publicUrl,
    fileName: originalName,
  };
}

export async function deleteFromStorage(filePath: string | null): Promise<void> {
  const key = getStorageKey(filePath);
  if (!key) return;

  const supabase = getSupabase();
  const { error } = await supabase.storage.from(BUCKET).remove([key]);
  if (error) {
    console.warn('Failed to delete storage object:', error.message);
  }
}
