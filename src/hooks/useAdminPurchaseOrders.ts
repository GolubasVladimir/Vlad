import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAdmin } from './useAdmin';
import type { Tables, Json } from '@/integrations/supabase/types';

type PurchaseOrder = Tables<'purchase_orders'>;

interface OrderItem {
  product_id: string;
  name: string;
  price: number;
  quantity: number;
  image_url?: string;
  battery_option?: 'standard' | 'new';
  battery_fee?: number;
}

interface ShippingAddress {
  name?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
}

export interface PurchaseOrderWithParsed extends Omit<PurchaseOrder, 'items' | 'shipping_address'> {
  items: OrderItem[];
  shipping_address: ShippingAddress | null;
}

export const useAdminPurchaseOrders = () => {
  const { isAdmin } = useAdmin();
  const queryClient = useQueryClient();

  const ordersQuery = useQuery({
    queryKey: ['adminPurchaseOrders'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('purchase_orders')
        .select('*')
        .neq('status', 'pending')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data.map(order => ({
        ...order,
        items: (order.items as unknown as OrderItem[]) || [],
        shipping_address: order.shipping_address as unknown as ShippingAddress | null,
      })) as PurchaseOrderWithParsed[];
    },
    enabled: isAdmin,
  });

  const updateOrderMutation = useMutation({
    mutationFn: async ({ 
      id, 
      status, 
      tracking_number, 
      notes,
      sendNotification 
    }: { 
      id: string; 
      status?: string; 
      tracking_number?: string;
      notes?: string;
      sendNotification?: boolean;
    }) => {
      const updates: Partial<PurchaseOrder> = {};
      if (status !== undefined) updates.status = status;
      if (tracking_number !== undefined) updates.tracking_number = tracking_number;
      if (notes !== undefined) updates.notes = notes;
      
      const { data, error } = await supabase
        .from('purchase_orders')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;

      // Send notification email if requested
      if (sendNotification && data) {
        const order = data as PurchaseOrder;
        const items = (order.items as unknown as OrderItem[]) || [];
        const shippingAddress = order.shipping_address as unknown as ShippingAddress | null;
        
        await supabase.functions.invoke('send-order-email', {
          body: {
            orderId: order.id,
            customerEmail: order.customer_email,
            customerName: order.customer_name,
            items,
            totalAmount: order.total_amount,
            shippingAddress,
            type: 'status_update',
            newStatus: order.status,
            trackingNumber: order.tracking_number,
          },
        });
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminPurchaseOrders'] });
    },
  });

  const statsQuery = useQuery({
    queryKey: ['adminPurchaseStats'],
    queryFn: async () => {
      const { data: orders, error } = await supabase
        .from('purchase_orders')
        .select('status, total_amount')
        .neq('status', 'pending');
      if (error) throw error;

      const stats = {
        total: orders.length,
        pending: 0,
        processing: orders.filter(o => o.status === 'processing').length,
        shipped: orders.filter(o => o.status === 'shipped').length,
        delivered: orders.filter(o => o.status === 'delivered').length,
        cancelled: orders.filter(o => o.status === 'cancelled').length,
        totalRevenue: orders.reduce((sum, o) => sum + Number(o.total_amount), 0),
        deliveredRevenue: orders.filter(o => o.status === 'delivered').reduce((sum, o) => sum + Number(o.total_amount), 0),
      };
      return stats;
    },
    enabled: isAdmin,
  });

  return {
    orders: ordersQuery.data ?? [],
    stats: statsQuery.data,
    isLoading: ordersQuery.isLoading,
    updateOrder: updateOrderMutation.mutateAsync,
    isUpdating: updateOrderMutation.isPending,
  };
};
