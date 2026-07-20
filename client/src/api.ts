import type { Content, Faculty } from './types';

const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? '';

/** Build a full URL for API or static asset paths (works in dev and production). */
export function apiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_URL}${normalized}`;
}

const API_BASE = apiUrl('/api');

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return response.json();
}

export async function registerFaculty(name: string, email: string): Promise<Faculty> {
  const response = await fetch(`${API_BASE}/faculty`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email }),
  });
  return handleResponse<Faculty>(response);
}

export async function fetchContent(params?: {
  q?: string;
  faculty?: string;
}): Promise<Content[]> {
  const searchParams = new URLSearchParams();
  if (params?.q) searchParams.set('q', params.q);
  if (params?.faculty) searchParams.set('faculty', params.faculty);

  const query = searchParams.toString();
  const url = `${API_BASE}/content${query ? `?${query}` : ''}`;
  const response = await fetch(url);
  return handleResponse<Content[]>(response);
}

export async function fetchContentById(id: number): Promise<Content> {
  const response = await fetch(`${API_BASE}/content/${id}`);
  return handleResponse<Content>(response);
}

export async function uploadFile(file: File): Promise<{ filePath: string; fileName: string }> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    body: formData,
  });
  return handleResponse(response);
}

export async function createContent(
  facultyId: number,
  data: {
    title: string;
    body: string;
    linkUrl?: string;
    filePath?: string;
    fileName?: string;
  }
): Promise<Content> {
  const response = await fetch(`${API_BASE}/content`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ facultyId, ...data }),
  });
  return handleResponse<Content>(response);
}

export async function updateContent(
  id: number,
  facultyId: number,
  data: {
    title: string;
    body: string;
    linkUrl?: string;
    filePath?: string;
    fileName?: string;
    removeFile?: boolean;
  }
): Promise<Content> {
  const response = await fetch(`${API_BASE}/content/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ facultyId, ...data }),
  });
  return handleResponse<Content>(response);
}

export async function deleteContent(id: number, facultyId: number): Promise<void> {
  const response = await fetch(`${API_BASE}/content/${id}?facultyId=${facultyId}`, {
    method: 'DELETE',
  });
  return handleResponse(response);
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

/** Resolve uploaded file paths against the API host in production. */
export function assetUrl(filePath: string | null): string {
  if (!filePath) return '';
  if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
    return filePath;
  }
  return apiUrl(filePath);
}
