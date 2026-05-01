-- Table for press news managed by admin
CREATE TABLE public.press_news (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  published_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.press_news ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view press news"
  ON public.press_news FOR SELECT
  USING (true);

CREATE POLICY "Admins can insert press news"
  ON public.press_news FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update press news"
  ON public.press_news FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete press news"
  ON public.press_news FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_press_news_updated_at
  BEFORE UPDATE ON public.press_news
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_press_news_published_at ON public.press_news(published_at DESC);