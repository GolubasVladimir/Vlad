-- ============ ENUM pentru status unitate ============
CREATE TYPE public.unit_status AS ENUM ('available', 'reserved', 'sold', 'returned', 'damaged');

-- ============ Tabel product_units (IMEI per unitate) ============
CREATE TABLE public.product_units (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  imei TEXT NOT NULL UNIQUE,
  status public.unit_status NOT NULL DEFAULT 'available',
  notes TEXT,
  sold_to_order_id UUID REFERENCES public.purchase_orders(id) ON DELETE SET NULL,
  sold_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT imei_format CHECK (char_length(imei) BETWEEN 14 AND 17)
);

CREATE INDEX idx_product_units_product ON public.product_units(product_id);
CREATE INDEX idx_product_units_status ON public.product_units(status);
CREATE INDEX idx_product_units_order ON public.product_units(sold_to_order_id);

ALTER TABLE public.product_units ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage product units"
  ON public.product_units FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can view units linked to their orders"
  ON public.product_units FOR SELECT
  USING (
    sold_to_order_id IN (
      SELECT id FROM public.purchase_orders WHERE user_id = auth.uid()
    )
  );

CREATE TRIGGER update_product_units_updated_at
  BEFORE UPDATE ON public.product_units
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ Tabel order_units (legătură comandă <-> unități IMEI) ============
CREATE TABLE public.order_units (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES public.purchase_orders(id) ON DELETE CASCADE,
  product_unit_id UUID NOT NULL REFERENCES public.product_units(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(product_unit_id)
);

CREATE INDEX idx_order_units_order ON public.order_units(order_id);

ALTER TABLE public.order_units ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage order units"
  ON public.order_units FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can view their own order units"
  ON public.order_units FOR SELECT
  USING (
    order_id IN (SELECT id FROM public.purchase_orders WHERE user_id = auth.uid())
  );

-- ============ Tabel audit_logs ============
CREATE TABLE public.audit_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  user_email TEXT,
  table_name TEXT NOT NULL,
  record_id TEXT NOT NULL,
  action TEXT NOT NULL,
  old_values JSONB,
  new_values JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_audit_logs_table ON public.audit_logs(table_name);
CREATE INDEX idx_audit_logs_record ON public.audit_logs(record_id);
CREATE INDEX idx_audit_logs_created ON public.audit_logs(created_at DESC);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view audit logs"
  ON public.audit_logs FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "System can insert audit logs"
  ON public.audit_logs FOR INSERT
  WITH CHECK (true);

-- ============ Funcție trigger generică pentru audit ============
CREATE OR REPLACE FUNCTION public.log_audit_event()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_user_email TEXT;
  v_record_id TEXT;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NOT NULL THEN
    SELECT email INTO v_user_email FROM public.profiles WHERE id = v_user_id;
  END IF;

  IF (TG_OP = 'DELETE') THEN
    v_record_id := OLD.id::TEXT;
    INSERT INTO public.audit_logs (user_id, user_email, table_name, record_id, action, old_values, new_values)
    VALUES (v_user_id, v_user_email, TG_TABLE_NAME, v_record_id, 'DELETE', to_jsonb(OLD), NULL);
    RETURN OLD;
  ELSIF (TG_OP = 'UPDATE') THEN
    v_record_id := NEW.id::TEXT;
    INSERT INTO public.audit_logs (user_id, user_email, table_name, record_id, action, old_values, new_values)
    VALUES (v_user_id, v_user_email, TG_TABLE_NAME, v_record_id, 'UPDATE', to_jsonb(OLD), to_jsonb(NEW));
    RETURN NEW;
  ELSIF (TG_OP = 'INSERT') THEN
    v_record_id := NEW.id::TEXT;
    INSERT INTO public.audit_logs (user_id, user_email, table_name, record_id, action, old_values, new_values)
    VALUES (v_user_id, v_user_email, TG_TABLE_NAME, v_record_id, 'INSERT', NULL, to_jsonb(NEW));
    RETURN NEW;
  END IF;
  RETURN NULL;
END;
$$;

-- ============ Atașare trigger pe tabele critice ============
CREATE TRIGGER audit_products
  AFTER INSERT OR UPDATE OR DELETE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();

CREATE TRIGGER audit_purchase_orders
  AFTER INSERT OR UPDATE OR DELETE ON public.purchase_orders
  FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();

CREATE TRIGGER audit_sell_orders
  AFTER INSERT OR UPDATE OR DELETE ON public.sell_orders
  FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();

CREATE TRIGGER audit_product_units
  AFTER INSERT OR UPDATE OR DELETE ON public.product_units
  FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();