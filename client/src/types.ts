export type UserRole = 'faculty' | 'admin';

export interface Profile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  created_at: string;
}

export interface Content {
  id: number;
  faculty_id: string;
  title: string;
  body: string;
  link_url: string | null;
  file_path: string | null;
  file_name: string | null;
  created_at: string;
  updated_at: string;
  faculty_name: string;
  faculty_email: string;
}

export interface ContentFormData {
  title: string;
  body: string;
  linkUrl: string;
  file?: File | null;
  removeFile?: boolean;
}
