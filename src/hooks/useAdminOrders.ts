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
      // First get sell orders with profiles
      const { data: orders, error: ordersError } = await supabase
        .from('sell_orders')
        .select(`
          *,
          profiles (*)
        `)
        .order('created_at', { ascending: false });
      if (ordersError) throw ordersError;
      
      // Get unique user IDs to fetch payout info
      const userIds = [...new Set(orders.map(o => o.user_id))];
      
      // Fetch payout info for all users
      const { data: payoutData, error: payoutError } = await supabase
        .from('payout_info')
        .select('*')
        .in('user_id', userIds);
      
      if (payoutError) {
        console.error('Failed to fetch payout info:', payoutError);
      }
      
      // Map payout info to orders by user_id
      const payoutByUser = (payoutData || []).reduce((acc, payout) => {
        if (!acc[payout.user_id]) acc[payout.user_id] = [];
        acc[payout.user_id].push(payout);
        return acc;
      }, {} as Record<string, PayoutInfo[]>);
      
      // Combine orders with payout info
      const ordersWithPayout = orders.map(order => ({
        ...order,
        payout_info: payoutByUser[order.user_id] || null,
      }));
      
      return ordersWithPayout as unknown as OrderWithDetails[];
    },
    enabled: isAdmin,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ 
      id, 
      status, 
      notes,
      sendEmail = true 
    }: { 
      id: string; 
      status: OrderStatus; 
      notes?: string;
      sendEmail?: boolean;
    }) => {
      const updates: { status: OrderStatus; notes?: string } = { status };
      if (notes !== undefined) updates.notes = notes;
      
      // First get the order details for email
      const { data: orderData, error: orderError } = await supabase
        .from('sell_orders')
        .select(`*, profiles (*)`)
        .eq('id', id)
        .single();
      
      if (orderError) throw orderError;
      
      // Update the order status
      const { data, error } = await supabase
        .from('sell_orders')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;

      // Send email notification for relevant status transitions
      const emailTypeMap: Record<string, 'offer_accepted' | 'offer_rejected' | 'device_received' | 'payment_sent'> = {
        verified: 'offer_accepted',
        cancelled: 'offer_rejected',
        received: 'device_received',
        paid: 'payment_sent',
      };
      const emailType = emailTypeMap[status as string];

      if (sendEmail && emailType) {
        try {
          const emailPayload = {
            orderId: id,
            sellerEmail: orderData.profiles?.email,
            sellerName: orderData.profiles?.full_name || 'Customer',
            sellerPhone: orderData.profiles?.phone,
            deviceInfo: {
              brand: orderData.brand,
              model: orderData.model,
              storage: orderData.storage,
              condition: orderData.condition,
              quotedPrice: orderData.quoted_price,
            },
            type: emailType,
            rejectionReason: status === 'cancelled' ? notes : undefined,
          };

          await supabase.functions.invoke('send-sell-order-email', {
            body: emailPayload,
          });
          
          console.log(`Status update email sent for order ${id}`);
        } catch (emailError) {
          console.error('Failed to send status update email:', emailError);
          // Don't fail the status update if email fails
        }
      }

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
