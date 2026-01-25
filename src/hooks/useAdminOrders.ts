import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAdmin } from './useAdmin';
import type { Tables, Enums } from '@/integrations/supabase/types';

type SellOrder = Tables<'sell_orders'>;
type Profile = Tables<'profiles'>;
type PayoutInfo = Tables<'payout_info'>;
type OrderStatus = Enums<'order_status'>;

interface OrderWithDetails extends SellOrder {
  profiles: Profile | null;
  payout_info: PayoutInfo[] | null;
}

export const useAdminOrders = () => {
  const { isAdmin } = useAdmin();
  const queryClient = useQueryClient();

  const ordersQuery = useQuery({
    queryKey: ['adminOrders'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sell_orders')
        .select(`
          *,
          profiles (*),
          payout_info:payout_info(*)
        `)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as unknown as OrderWithDetails[];
    },
    enabled: isAdmin,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, notes }: { id: string; status: OrderStatus; notes?: string }) => {
      const updates: { status: OrderStatus; notes?: string } = { status };
      if (notes !== undefined) updates.notes = notes;
      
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
      queryClient.invalidateQueries({ queryKey: ['adminOrders'] });
    },
  });

  const statsQuery = useQuery({
    queryKey: ['adminStats'],
    queryFn: async () => {
      const { data: orders, error } = await supabase
        .from('sell_orders')
        .select('status, quoted_price');
      if (error) throw error;

      const stats = {
        total: orders.length,
        pending: orders.filter(o => o.status === 'pending').length,
        shipped: orders.filter(o => o.status === 'shipped').length,
        received: orders.filter(o => o.status === 'received').length,
        verified: orders.filter(o => o.status === 'verified').length,
        paid: orders.filter(o => o.status === 'paid').length,
        cancelled: orders.filter(o => o.status === 'cancelled').length,
        totalValue: orders.reduce((sum, o) => sum + o.quoted_price, 0),
        paidValue: orders.filter(o => o.status === 'paid').reduce((sum, o) => sum + o.quoted_price, 0),
      };
      return stats;
    },
    enabled: isAdmin,
  });

  return {
    orders: ordersQuery.data ?? [],
    stats: statsQuery.data,
    isLoading: ordersQuery.isLoading,
    updateStatus: updateStatusMutation.mutateAsync,
    isUpdating: updateStatusMutation.isPending,
  };
};
