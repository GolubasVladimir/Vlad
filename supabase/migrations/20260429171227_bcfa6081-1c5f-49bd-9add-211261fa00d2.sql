DELETE FROM public.profiles a USING public.profiles b
WHERE a.created_at > b.created_at AND a.phone = b.phone AND a.phone IS NOT NULL AND a.phone <> '';

CREATE UNIQUE INDEX IF NOT EXISTS profiles_phone_unique_idx ON public.profiles(phone) WHERE phone IS NOT NULL AND phone <> '';

CREATE OR REPLACE FUNCTION public.check_user_exists(_email text, _phone text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email_exists boolean := false;
  v_phone_exists boolean := false;
BEGIN
  IF _email IS NOT NULL AND _email <> '' THEN
    SELECT EXISTS(SELECT 1 FROM auth.users WHERE lower(email) = lower(_email)) INTO v_email_exists;
  END IF;

  IF _phone IS NOT NULL AND _phone <> '' THEN
    SELECT EXISTS(SELECT 1 FROM public.profiles WHERE phone = _phone) INTO v_phone_exists;
  END IF;

  RETURN jsonb_build_object('email_exists', v_email_exists, 'phone_exists', v_phone_exists);
END;
$$;

GRANT EXECUTE ON FUNCTION public.check_user_exists(text, text) TO anon, authenticated;