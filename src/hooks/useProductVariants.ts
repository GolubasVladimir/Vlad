import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { Tables } from '@/integrations/supabase/types';

export type ProductVariant = Tables<'product_variants'>;

export const useProductVariants = (productId: string | undefined) => {
  return useQuery({
    queryKey: ['product-variants', productId],
    queryFn: async () => {
      if (!productId) return [];
      const { data, error } = await supabase
        .from('product_variants')
        .select('*')
        .eq('product_id', productId)
        .eq('is_active', true)
        .order('sort_order', { ascending: true })
        .order('price', { ascending: true });
      if (error) throw error;
      return data as ProductVariant[];
    },
    enabled: !!productId,
  });
};

export const useAdminProductVariants = (productId: string | undefined) => {
  return useQuery({
    queryKey: ['admin-product-variants', productId],
    queryFn: async () => {
      if (!productId) return [];
      const { data, error } = await supabase
        .from('product_variants')
        .select('*')
        .eq('product_id', productId)
        .order('condition', { ascending: true })
        .order('storage', { ascending: true });
      if (error) throw error;
      return data as ProductVariant[];
    },
    enabled: !!productId,
  });
};

export const useCreateVariant = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Omit<ProductVariant, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('product_variants')
        .insert(input)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ['product-variants', vars.product_id] });
      qc.invalidateQueries({ queryKey: ['admin-product-variants', vars.product_id] });
      toast.success('Variantă adăugată');
    },
    onError: (e: Error) => toast.error(e.message),
  });
};

export const useUpdateVariant = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<ProductVariant> & { id: string }) => {
      const { data, error } = await supabase
        .from('product_variants')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['product-variants', data.product_id] });
      qc.invalidateQueries({ queryKey: ['admin-product-variants', data.product_id] });
    },
    onError: (e: Error) => toast.error(e.message),
  });
};

export const useDeleteVariant = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('product_variants').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['product-variants'] });
      qc.invalidateQueries({ queryKey: ['admin-product-variants'] });
      toast.success('Variantă ștearsă');
    },
    onError: (e: Error) => toast.error(e.message),
  });
};