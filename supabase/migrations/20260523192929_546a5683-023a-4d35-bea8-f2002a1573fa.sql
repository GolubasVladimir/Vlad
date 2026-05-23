
-- 1) Make return-photos bucket private
UPDATE storage.buckets SET public = false WHERE id = 'return-photos';

-- Add owner-scoped storage policies for return-photos
DROP POLICY IF EXISTS "Users can view own return photos" ON storage.objects;
CREATE POLICY "Users can view own return photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'return-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

DROP POLICY IF EXISTS "Admins can view all return photos" ON storage.objects;
CREATE POLICY "Admins can view all return photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'return-photos' AND public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Users can upload own return photos" ON storage.objects;
CREATE POLICY "Users can upload own return photos"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'return-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

DROP POLICY IF EXISTS "Users can delete own return photos" ON storage.objects;
CREATE POLICY "Users can delete own return photos"
ON storage.objects FOR DELETE
USING (bucket_id = 'return-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- 2) Add UPDATE policy for device-photos bucket
DROP POLICY IF EXISTS "Users can update own device photos" ON storage.objects;
CREATE POLICY "Users can update own device photos"
ON storage.objects FOR UPDATE
USING (bucket_id = 'device-photos' AND auth.uid()::text = (storage.foldername(name))[1])
WITH CHECK (bucket_id = 'device-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- 3) Tighten purchase_orders INSERT - require authenticated user and user_id = auth.uid()
DROP POLICY IF EXISTS "Users can create purchase orders" ON public.purchase_orders;
CREATE POLICY "Users can create purchase orders"
ON public.purchase_orders FOR INSERT
TO authenticated
WITH CHECK (auth.uid() IS NOT NULL AND user_id = auth.uid());

-- 4) Fix search_path on pgmq helper functions
ALTER FUNCTION public.move_to_dlq(text, text, bigint, jsonb) SET search_path = public;
ALTER FUNCTION public.enqueue_email(text, jsonb) SET search_path = public;
ALTER FUNCTION public.read_email_batch(text, integer, integer) SET search_path = public;
ALTER FUNCTION public.delete_email(text, bigint) SET search_path = public;

-- 5) Revoke EXECUTE on internal SECURITY DEFINER functions from anon/authenticated
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.log_audit_event() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.handle_return_created() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.handle_return_status_change() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.move_to_dlq(text, text, bigint, jsonb) FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.enqueue_email(text, jsonb) FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.read_email_batch(text, integer, integer) FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.delete_email(text, bigint) FROM anon, authenticated, public;
