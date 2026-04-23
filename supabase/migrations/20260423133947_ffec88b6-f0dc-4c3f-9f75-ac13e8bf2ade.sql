
-- Restrictioneaza politica SELECT pe return-photos: doar adminul si proprietarul vad in liste
DROP POLICY IF EXISTS "Public can view return photos" ON storage.objects;

CREATE POLICY "Owners and admins can view return photos"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'return-photos'
    AND (
      auth.uid()::text = (storage.foldername(name))[1]
      OR public.has_role(auth.uid(), 'admin'::app_role)
    )
  );
