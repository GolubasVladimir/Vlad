-- Drop the overly permissive INSERT policy
DROP POLICY "Users can create purchase orders" ON public.purchase_orders;

-- Create a more secure INSERT policy that ties to user_id
CREATE POLICY "Users can create purchase orders"
ON public.purchase_orders
FOR INSERT
WITH CHECK (
  -- Must be authenticated OR be created via edge function (service role)
  auth.uid() IS NOT NULL AND (user_id IS NULL OR user_id = auth.uid())
);