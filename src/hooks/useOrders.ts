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
        .eq('user_id', user.id)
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
      sellerPhone: string;
      color?: string | null;
      shippingInfo?: {
        address?: string;
        city?: string;
        state?: string;
        zip?: string;
        country?: string;
      };
    }) => {
      if (!user) throw new Error('Must be logged in');
      
      // First update the user's profile with their phone number
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ phone: order.sellerPhone })
        .eq('id', user.id);
      
      if (profileError) {
        console.error('Failed to update profile phone:', profileError);
      }
      
      // Get user profile for email notifications
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, email, phone')
        .eq('id', user.id)
        .single();
      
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
          color: order.color,
          shipping_address: order.shippingInfo ?? null,
        } as any)
        .select()
        .single();
      if (error) throw error;

      // Send confirmation emails (seller + admin)
      try {
        const emailPayload = {
          orderId: data.id,
          sellerEmail: profile?.email || user.email,
          sellerName: profile?.full_name || 'Customer',
          sellerPhone: profile?.phone,
          deviceInfo: {
            brand: order.brand,
            model: order.model,
            storage: order.storage,
            condition: order.condition,
            quotedPrice: order.quoted_price,
          },
          shippingInfo: order.shippingInfo,
        };

        // Send seller confirmation
        await supabase.functions.invoke('send-sell-order-email', {
          body: { ...emailPayload, type: 'seller_confirmation' },
        });

        // Send admin notification
        await supabase.functions.invoke('send-sell-order-email', {
          body: { ...emailPayload, type: 'admin_notification' },
        });
      } catch (emailError) {
        console.error('Failed to send confirmation emails:', emailError);
        // Don't fail the order creation if emails fail
      }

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
