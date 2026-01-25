import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { Tables } from '@/integrations/supabase/types';

export type SellOrder = Tables<'sell_orders'>;

export const useOrders = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const ordersQuery = useQuery({
    queryKey: ['orders', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('sell_orders')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const createOrderMutation = useMutation({
    mutationFn: async (order: {
      category: string;
      brand: string;
      model: string;
      storage: string | null;
      condition: string;
      quoted_price: number;
      images?: string[];
    }) => {
      if (!user) throw new Error('Must be logged in');
      const { data, error } = await supabase
        .from('sell_orders')
        .insert({
          category: order.category,
          brand: order.brand,
          model: order.model,
          storage: order.storage,
          condition: order.condition,
          quoted_price: order.quoted_price,
          images: order.images || [],
          user_id: user.id,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });

  const updateOrderMutation = useMutation({
    mutationFn: async ({ id, ...updates }: { id: string } & Partial<SellOrder>) => {
      const { data, error } = await supabase
        .from('sell_orders')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });

  return {
    orders: ordersQuery.data ?? [],
    isLoading: ordersQuery.isLoading,
    error: ordersQuery.error,
    createOrder: createOrderMutation.mutateAsync,
    updateOrder: updateOrderMutation.mutateAsync,
    isCreating: createOrderMutation.isPending,
  };
};
