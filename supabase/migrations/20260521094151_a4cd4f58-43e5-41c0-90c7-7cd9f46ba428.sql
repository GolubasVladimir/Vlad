CREATE OR REPLACE FUNCTION public.get_loyalty_stats(_user_id uuid)
 RETURNS TABLE(total_transactions integer, total_purchases integer, total_sales integer, current_level integer, discount_percent integer, next_threshold integer, transactions_until_next integer)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_purchases INTEGER;
  v_sales INTEGER;
  v_total INTEGER;
  v_level INTEGER;
  v_discount INTEGER;
  v_next INTEGER;
BEGIN
  -- Numara fiecare produs din comenzile de cumparare (suma cantitatilor din items jsonb)
  SELECT COALESCE(SUM(GREATEST(COALESCE((item->>'quantity')::int, 1), 1)), 0)::int INTO v_purchases
  FROM public.purchase_orders po,
       LATERAL jsonb_array_elements(po.items) AS item
  WHERE po.user_id = _user_id
    AND po.status IN ('paid', 'delivered', 'shipped');

  -- Numara fiecare dispozitiv vandut (o vanzare = un dispozitiv)
  SELECT COUNT(*)::int INTO v_sales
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
$function$;