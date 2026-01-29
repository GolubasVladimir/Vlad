-- Add color column to sell_orders table
ALTER TABLE public.sell_orders ADD COLUMN IF NOT EXISTS color TEXT;