import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAdmin } from './useAdmin';
import type { Database } from '@/integrations/supabase/types';

export type ProductUnit = Database['public']['Tables']['product_units']['Row'];
export type UnitStatus = Database['public']['Enums']['unit_status'];

export const useProductUnits = (productId?: string) => {
  const { isAdmin } = useAdmin();
  return useQuery({
    queryKey: ['product-units', productId],
    queryFn: async () => {
      let query = supabase.from('product_units').select('*').order('created_at', { ascending: false });
      if (productId) query = query.eq('product_id', productId);
      const { data, error } = await query;
      if (error) throw error;
      return data as ProductUnit[];
    },
    enabled: isAdmin,
  });
};

export const useAddProductUnits = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ productId, imeis, notes }: { productId: string; imeis: string[]; notes?: string }) => {
      const rows = imeis.map((imei) => ({
        product_id: productId,
        imei: imei.trim(),
        notes: notes || null,
      }));
      const { data, error } = await supabase.from('product_units').insert(rows).select();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-units'] });
    },
  });
};

export const useUpdateProductUnit = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: string; status?: UnitStatus; notes?: string | null; imei?: string }) => {
      const { data, error } = await supabase.from('product_units').update(updates).eq('id', id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-units'] });
    },
  });
};

export const useDeleteProductUnit = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('product_units').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-units'] });
    },
  });
};

export const useAvailableUnitsCount = () => {
  const { isAdmin } = useAdmin();
  return useQuery({
    queryKey: ['product-units-counts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('product_units')
        .select('product_id, status');
      if (error) throw error;
      const counts: Record<string, { available: number; sold: number; total: number }> = {};
      data.forEach((u) => {
        if (!counts[u.product_id]) counts[u.product_id] = { available: 0, sold: 0, total: 0 };
        counts[u.product_id].total++;
        if (u.status === 'available') counts[u.product_id].available++;
        if (u.status === 'sold') counts[u.product_id].sold++;
      });
      return counts;
    },
    enabled: isAdmin,
  });
};