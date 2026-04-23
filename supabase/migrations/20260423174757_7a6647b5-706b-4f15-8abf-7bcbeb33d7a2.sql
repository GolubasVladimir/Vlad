CREATE TABLE public.product_color_images (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  color text NOT NULL,
  images text[] NOT NULL DEFAULT '{}',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (product_id, color)
);

CREATE INDEX idx_product_color_images_product ON public.product_color_images(product_id);

ALTER TABLE public.product_color_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view product color images"
ON public.product_color_images
FOR SELECT
USING (true);

CREATE POLICY "Admins can manage product color images"
ON public.product_color_images
FOR ALL
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_product_color_images_updated_at
BEFORE UPDATE ON public.product_color_images
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();