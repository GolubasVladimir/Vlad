-- ============ ENUM pentru status retur ============
CREATE TYPE public.return_status AS ENUM (
  'new',
  'in_review',
  'awaiting_pickup',
  'received',
  'refunded',
  'rejected'
);

-- ============ Tabel returns ============
CREATE TABLE public.returns (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  order_id UUID NOT NULL REFERENCES public.purchase_orders(id) ON DELETE CASCADE,
  product_unit_id UUID REFERENCES public.product_units(id) ON DELETE SET NULL,
  imei TEXT,
  product_name TEXT,
  product_color TEXT,
  product_storage TEXT,
  reason TEXT NOT NULL,
  description TEXT,
  status public.return_status NOT NULL DEFAULT 'new',
  admin_notes TEXT,
  refund_amount NUMERIC,
  received_at TIMESTAMPTZ,
  refunded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_returns_user ON public.returns(user_id);
CREATE INDEX idx_returns_order ON public.returns(order_id);
CREATE INDEX idx_returns_status ON public.returns(status);
CREATE INDEX idx_returns_created ON public.returns(created_at DESC);

ALTER TABLE public.returns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own returns"
  ON public.returns FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create returns for own orders within 30 days"
  ON public.returns FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.purchase_orders po
      WHERE po.id = order_id
        AND po.user_id = auth.uid()
        AND po.status IN ('paid', 'delivered', 'shipped')
        AND po.updated_at > (now() - interval '30 days')
    )
  );

CREATE POLICY "Admins can view all returns"
  ON public.returns FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update returns"
  ON public.returns FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_returns_updated_at
  BEFORE UPDATE ON public.returns
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER audit_returns
  AFTER INSERT OR UPDATE OR DELETE ON public.returns
  FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();

-- ============ Funcție loialitate ============
CREATE OR REPLACE FUNCTION public.get_loyalty_stats(_user_id UUID)
RETURNS TABLE (
  total_transactions INTEGER,
  total_purchases INTEGER,
  total_sales INTEGER,
  current_level INTEGER,
  discount_percent INTEGER,
  next_threshold INTEGER,
  transactions_until_next INTEGER
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_purchases INTEGER;
  v_sales INTEGER;
  v_total INTEGER;
  v_level INTEGER;
  v_discount INTEGER;
  v_next INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_purchases
  FROM public.purchase_orders
  WHERE user_id = _user_id
    AND status IN ('paid', 'delivered', 'shipped');

  SELECT COUNT(*) INTO v_sales
  FROM public.sell_orders
  WHERE user_id = _user_id
    AND status IN ('paid', 'received', 'verified');

  v_total := v_purchases + v_sales;

  IF v_total >= 150 THEN
    v_level := 3; v_discount := 15; v_next := 999999;
  ELSIF v_total >= 100 THEN
    v_level := 2; v_discount := 10; v_next := 150;
  ELSIF v_total >= 50 THEN
    v_level := 1; v_discount := 5; v_next := 100;
  ELSE
    v_level := 0; v_discount := 0; v_next := 50;
  END IF;

  RETURN QUERY SELECT
    v_total,
    v_purchases,
    v_sales,
    v_level,
    v_discount,
    v_next,
    GREATEST(v_next - v_total, 0);
END;
$$;