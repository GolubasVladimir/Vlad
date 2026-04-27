import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { Tables } from '@/integrations/supabase/types';

export type PurchaseOrder = Tables<'purchase_orders'>;

export interface PurchaseOrderItem {
  id?: string;
  product_id?: string;
  name: string;
  brand?: string;
  category?: string;
  condition?: string;
  storage?: string;
  color?: string;
  price: number;
  quantity: number;
  image_url?: string;
  battery_option?: 'standard' | 'new';
  battery_fee?: number;
}

export const usePurchaseOrders = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['purchase-orders', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from('purchase_orders')
        .select('*')
        .eq('user_id', user.id)
        .neq('status', 'pending')
        .neq('status', 'return_pending')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as PurchaseOrder[];
    },
    enabled: !!user,
  });
};

export const parseOrderItems = (items: unknown): PurchaseOrderItem[] => {
  if (!items || !Array.isArray(items)) return [];
  return items as PurchaseOrderItem[];
};
