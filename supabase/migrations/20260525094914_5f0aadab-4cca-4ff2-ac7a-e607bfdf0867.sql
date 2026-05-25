
-- Enum pentru statusuri garanție
CREATE TYPE public.warranty_status AS ENUM (
  'new',
  'in_review',
  'awaiting_pickup',
  'received',
  'in_repair',
  'repaired',
  'shipped_back',
  'completed',
  'rejected'
);

-- Tabel cereri de garanție
CREATE TABLE public.warranty_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  order_id UUID NOT NULL,
  product_unit_id UUID,
  imei TEXT,
  product_name TEXT,
  product_color TEXT,
  product_storage TEXT,
  reason TEXT NOT NULL,
  pickup_date DATE,
  pickup_address JSONB,
  images TEXT[] DEFAULT '{}',
  status public.warranty_status NOT NULL DEFAULT 'new',
  admin_notes TEXT,
  received_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.warranty_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own warranty requests"
ON public.warranty_requests FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all warranty requests"
ON public.warranty_requests FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can create warranty for own orders"
ON public.warranty_requests FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND EXISTS (
    SELECT 1 FROM public.purchase_orders po
    WHERE po.id = warranty_requests.order_id
      AND po.user_id = auth.uid()
      AND po.status IN ('paid','delivered','shipped')
  )
);

CREATE POLICY "Admins can update warranty requests"
ON public.warranty_requests FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_warranty_requests_updated_at
BEFORE UPDATE ON public.warranty_requests
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_warranty_user ON public.warranty_requests(user_id);
CREATE INDEX idx_warranty_order ON public.warranty_requests(order_id);
CREATE INDEX idx_warranty_status ON public.warranty_requests(status);

-- Storage policies pentru warranty în bucket-ul existent return-photos (folosim folder distinct)
-- Bucket return-photos e deja privat, deci adăugăm policies pentru subfolderul warranty/
CREATE POLICY "Users can upload warranty photos to own folder"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'return-photos'
  AND (storage.foldername(name))[1] = 'warranty'
  AND (storage.foldername(name))[2] = auth.uid()::text
);
