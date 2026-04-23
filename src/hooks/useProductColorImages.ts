import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface ProductColorImages {
  id: string;
  product_id: string;
  color: string;
  images: string[];
  sort_order: number;
  created_at: string;
  updated_at: string;
}

/** Fetch all per-color image groups for a product. */
export const useProductColorImages = (productId?: string) => {
  return useQuery({
    queryKey: ['product-color-images', productId],
    queryFn: async () => {
      if (!productId) return [] as ProductColorImages[];
      const { data, error } = await supabase
        .from('product_color_images')
        .select('*')
        .eq('product_id', productId)
        .order('sort_order', { ascending: true });
      if (error) throw error;
      return data as ProductColorImages[];
    },
    enabled: !!productId,
  });
};

export const useUpsertProductColorImages = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      product_id: string;
      color: string;
      images: string[];
    }) => {
      const { data, error } = await supabase
        .from('product_color_images')
        .upsert(
          {
            product_id: payload.product_id,
            color: payload.color,
            images: payload.images,
          },
          { onConflict: 'product_id,color' }
        )
        .select()
        .single();
      if (error) throw error;

      // Sync product thumbnail (image_url) with the first image of the first color group
      const { data: groups } = await supabase
        .from('product_color_images')
        .select('images, sort_order, created_at')
        .eq('product_id', payload.product_id)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });

      const firstImage = groups?.find((g) => g.images && g.images.length > 0)?.images[0];
      if (firstImage) {
        await supabase
          .from('products')
          .update({ image_url: firstImage })
          .eq('id', payload.product_id);
      }

      return data as ProductColorImages;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['product-color-images', data.product_id] });
      qc.invalidateQueries({ queryKey: ['products'] });
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      qc.invalidateQueries({ queryKey: ['product', data.product_id] });
      toast.success('Imagini salvate pentru această culoare');
    },
    onError: (e: Error) => toast.error(`Eroare la salvare: ${e.message}`),
  });
};

export const useDeleteProductColorImages = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('product_color_images')
        .delete()
        .eq('id', id);
      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['product-color-images'] });
      toast.success('Galerie de culoare ștearsă');
    },
    onError: (e: Error) => toast.error(`Eroare: ${e.message}`),
  });
};
