-- Înlocuim policy-ul prea permisiv cu unul restrictiv
DROP POLICY IF EXISTS "System can insert audit logs" ON public.audit_logs;

-- Doar triggerele (care rulează ca SECURITY DEFINER) pot insera; clienții obișnuiți nu pot insera direct
CREATE POLICY "Only service role can insert audit logs"
  ON public.audit_logs FOR INSERT
  TO service_role
  WITH CHECK (true);