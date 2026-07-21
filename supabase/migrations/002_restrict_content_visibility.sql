-- Restrict content visibility: users see only their own uploads; admins see all.
-- Also lock down storage reads to file owner or admin.
-- Run in Supabase SQL Editor after 001_auth_rbac.sql

DROP POLICY IF EXISTS "content_select_authenticated" ON content;

CREATE POLICY "content_select_own_or_admin"
  ON content FOR SELECT
  TO authenticated
  USING (faculty_id = auth.uid() OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "storage_uploads_select_public" ON storage.objects;

CREATE POLICY "storage_uploads_select_own_or_admin"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'uploads'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_admin(auth.uid())
    )
  );

-- Make the uploads bucket private in Dashboard → Storage → uploads → Settings
