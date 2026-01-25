-- Fix purchase_orders RLS policy vulnerability
-- Drop the existing policy that allows email-based access
DROP POLICY IF EXISTS "Users can view own purchase orders" ON public.purchase_orders;

-- Create a more secure policy that only matches on user_id for authenticated users
-- Guest checkout orders (user_id IS NULL) can only be viewed by admins
CREATE POLICY "Users can view own purchase orders" 
ON public.purchase_orders 
FOR SELECT 
USING (auth.uid() = user_id);