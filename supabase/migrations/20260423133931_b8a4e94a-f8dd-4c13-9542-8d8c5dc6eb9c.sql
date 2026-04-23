
-- 1. Adauga coloana images la returns (pentru pana la 5 poze)
ALTER TABLE public.returns
  ADD COLUMN IF NOT EXISTS images text[] DEFAULT '{}'::text[];

-- 2. Adauga pre_return_status la purchase_orders pentru a putea reveni la statusul initial daca returul e respins
ALTER TABLE public.purchase_orders
  ADD COLUMN IF NOT EXISTS pre_return_status text;

-- 3. Bucket public pentru poze retururi
INSERT INTO storage.buckets (id, name, public)
VALUES ('return-photos', 'return-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Politici storage pentru return-photos
DROP POLICY IF EXISTS "Public can view return photos" ON storage.objects;
CREATE POLICY "Public can view return photos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'return-photos');

DROP POLICY IF EXISTS "Authenticated users can upload return photos" ON storage.objects;
CREATE POLICY "Authenticated users can upload return photos"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'return-photos'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "Users can delete own return photos" ON storage.objects;
CREATE POLICY "Users can delete own return photos"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'return-photos'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- 4. Trigger: cand se creeaza un retur, marcheaza comanda ca return_pending
CREATE OR REPLACE FUNCTION public.handle_return_created()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.purchase_orders
  SET pre_return_status = COALESCE(pre_return_status, status),
      status = 'return_pending'
  WHERE id = NEW.order_id
    AND status NOT IN ('return_pending', 'returned');
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_return_created ON public.returns;
CREATE TRIGGER trg_return_created
  AFTER INSERT ON public.returns
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_return_created();

-- 5. Trigger: cand statusul returului se schimba, actualizeaza purchase_orders
CREATE OR REPLACE FUNCTION public.handle_return_status_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_other_active_returns int;
BEGIN
  IF NEW.status = OLD.status THEN
    RETURN NEW;
  END IF;

  IF NEW.status = 'refunded' THEN
    UPDATE public.purchase_orders
    SET status = 'returned',
        pre_return_status = NULL
    WHERE id = NEW.order_id;

  ELSIF NEW.status = 'rejected' THEN
    -- Verifica daca exista alte retururi inca active pentru aceeasi comanda
    SELECT COUNT(*) INTO v_other_active_returns
    FROM public.returns
    WHERE order_id = NEW.order_id
      AND id <> NEW.id
      AND status NOT IN ('rejected', 'refunded');

    IF v_other_active_returns = 0 THEN
      -- Niciun alt retur activ; revino la statusul initial
      UPDATE public.purchase_orders
      SET status = COALESCE(pre_return_status, 'paid'),
          pre_return_status = NULL
      WHERE id = NEW.order_id
        AND status = 'return_pending';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_return_status_change ON public.returns;
CREATE TRIGGER trg_return_status_change
  AFTER UPDATE ON public.returns
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_return_status_change();
