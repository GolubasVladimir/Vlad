-- Create products table for the e-commerce catalog
CREATE TABLE public.products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  category TEXT NOT NULL,
  condition TEXT NOT NULL DEFAULT 'new',
  storage TEXT,
  color TEXT,
  price NUMERIC NOT NULL,
  description TEXT,
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Public can view active products
CREATE POLICY "Anyone can view active products"
ON public.products
FOR SELECT
USING (is_active = true);

-- Admins can do everything
CREATE POLICY "Admins can manage products"
ON public.products
FOR ALL
USING (has_role(auth.uid(), 'admin'));

-- Create index for category filtering
CREATE INDEX idx_products_category ON public.products(category);
CREATE INDEX idx_products_brand ON public.products(brand);

-- Add trigger for updated_at
CREATE TRIGGER update_products_updated_at
BEFORE UPDATE ON public.products
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add images column to sell_orders for device photos
ALTER TABLE public.sell_orders ADD COLUMN images TEXT[] DEFAULT '{}';

-- Create storage bucket for product images
INSERT INTO storage.buckets (id, name, public) VALUES ('product-images', 'product-images', true);

-- Create storage bucket for device verification photos
INSERT INTO storage.buckets (id, name, public) VALUES ('device-photos', 'device-photos', false);

-- Storage policies for product images (public read, admin write)
CREATE POLICY "Public can view product images"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-images');

CREATE POLICY "Admins can upload product images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'product-images' AND has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update product images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'product-images' AND has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete product images"
ON storage.objects FOR DELETE
USING (bucket_id = 'product-images' AND has_role(auth.uid(), 'admin'));

-- Storage policies for device photos (owner and admin access)
CREATE POLICY "Users can upload own device photos"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'device-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view own device photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'device-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Admins can view all device photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'device-photos' AND has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete device photos"
ON storage.objects FOR DELETE
USING (bucket_id = 'device-photos' AND has_role(auth.uid(), 'admin'));